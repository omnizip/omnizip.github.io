import init, * as wasm from "./omnizip_wasm.js";

export default init;
export * from "./omnizip_wasm.js";

export const extraction = {
  detect: wasm.extraction_detect,
  extract: wasm.extraction_extract,
  extractRecursive: wasm.extraction_extract_recursive,
};

// Codecs whose engine streaming state is genuinely incremental (chunk in,
// chunk out; no whole-input or whole-output buffering). Kept in sync with
// `streaming_encoder_codecs()` / `streaming_decoder_codecs()` in the wasm
// module (asserted by tests/streaming.mjs).
const INCREMENTAL_ENCODERS = new Set(["bzip2", "deflate", "gzip", "lzfse", "zstd"]);
const INCREMENTAL_DECODERS = new Set(["bzip2", "deflate", "gzip", "lzfse", "zstd"]);

// Hard input cap for the buffered one-shot fallbacks (codecs without
// incremental engine state) and for the archive stream adapters, which cross
// the one-shot wasm boundary. Override per call with `{ maxBytes }`
// (`Infinity` disables).
const DEFAULT_MAX_BUFFER_BYTES = 256 * 1024 * 1024;

const toUint8Array = (chunk) => {
  if (chunk instanceof Uint8Array) return chunk;
  if (ArrayBuffer.isView(chunk)) {
    return new Uint8Array(chunk.buffer, chunk.byteOffset, chunk.byteLength);
  }
  if (chunk instanceof ArrayBuffer) return new Uint8Array(chunk);
  throw new TypeError("stream chunks must be Uint8Array or ArrayBuffer");
};

const concatChunks = (chunks) => {
  let total = 0;
  for (const chunk of chunks) total += chunk.byteLength;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
};

const normalizeOptions = (options) => {
  if (options === undefined || options === null) return {};
  if (typeof options !== "object") {
    throw new TypeError("stream options must be an object");
  }
  return options;
};

const resolveMaxBytes = (options) => {
  const opts = normalizeOptions(options);
  const value =
    opts.maxBytes === undefined ? DEFAULT_MAX_BUFFER_BYTES : opts.maxBytes;
  if (typeof value !== "number" || Number.isNaN(value) || value < 0) {
    throw new TypeError("maxBytes must be a non-negative number or Infinity");
  }
  return value;
};

const resolveChunkSize = (options) => {
  const opts = normalizeOptions(options);
  const value = opts.chunkSize;
  if (value === undefined || value === null) return undefined;
  if (!Number.isInteger(value) || value <= 0 || value > 0xffffffff) {
    throw new TypeError("chunkSize must be a positive 32-bit integer");
  }
  return value;
};

const overflowError = (context, limit) =>
  new RangeError(
    `${context} exceeds maxBytes (${limit}); pass { maxBytes } to raise the limit or Infinity to disable`,
  );

const collectReadable = async (readable, maxBytes = Infinity) => {
  if (!readable || typeof readable.getReader !== "function") {
    throw new TypeError("expected a ReadableStream");
  }
  const reader = readable.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value !== undefined && value !== null) {
        const bytes = toUint8Array(value);
        total += bytes.byteLength;
        if (total > maxBytes) {
          throw overflowError("stream input", maxBytes);
        }
        chunks.push(bytes);
      }
    }
  } finally {
    reader.releaseLock();
  }
  return concatChunks(chunks);
};

const readSource = async (source, maxBytes = Infinity) => {
  if (source instanceof Uint8Array) {
    if (source.byteLength > maxBytes) {
      throw overflowError("archive entry input", maxBytes);
    }
    return source;
  }
  if (ArrayBuffer.isView(source) || source instanceof ArrayBuffer) {
    const bytes = toUint8Array(source);
    if (bytes.byteLength > maxBytes) {
      throw overflowError("archive entry input", maxBytes);
    }
    return bytes;
  }
  if (source && typeof source.getReader === "function") {
    return collectReadable(source, maxBytes);
  }
  if (source && typeof source[Symbol.asyncIterator] === "function") {
    const chunks = [];
    let total = 0;
    for await (const chunk of source) {
      const bytes = toUint8Array(chunk);
      total += bytes.byteLength;
      if (total > maxBytes) {
        throw overflowError("archive entry input", maxBytes);
      }
      chunks.push(bytes);
    }
    return concatChunks(chunks);
  }
  throw new TypeError(
    "archive entry source must be Uint8Array, ArrayBuffer, " +
      "ReadableStream or AsyncIterable",
  );
};

// Incremental transform over a wasm StreamEncoder state: each input chunk is
// fed to the codec state and whatever compressed bytes are ready are
// enqueued immediately; the final tail is emitted from finish() in flush.
// Backpressure comes from TransformStream: the next transform() call waits
// while the readable queue is over its high-water mark.
const incrementalEncodeTransform = (codec, level, options) => {
  const chunkSize = resolveChunkSize(options);
  const lvl = level === null ? undefined : level;
  let state = null;
  const release = () => {
    if (state !== null) {
      state.free();
      state = null;
    }
  };
  return new TransformStream({
    transform(chunk, controller) {
      try {
        if (state === null) state = new wasm.StreamEncoder(codec, lvl, chunkSize);
        const out = state.push(toUint8Array(chunk), false);
        if (out.byteLength > 0) controller.enqueue(out);
      } catch (error) {
        release();
        throw error;
      }
    },
    flush(controller) {
      try {
        if (state === null) state = new wasm.StreamEncoder(codec, lvl, chunkSize);
        const tail = state.finish();
        if (tail.byteLength > 0) controller.enqueue(tail);
      } finally {
        release();
      }
    },
  });
};

const incrementalDecodeTransform = (codec, expectedSize, options) => {
  normalizeOptions(options);
  const expected = expectedSize === null ? undefined : expectedSize;
  let state = null;
  const release = () => {
    if (state !== null) {
      state.free();
      state = null;
    }
  };
  return new TransformStream({
    transform(chunk, controller) {
      try {
        if (state === null) state = new wasm.StreamDecoder(codec, expected);
        const out = state.push(toUint8Array(chunk), false);
        if (out.byteLength > 0) controller.enqueue(out);
      } catch (error) {
        release();
        throw error;
      }
    },
    flush(controller) {
      try {
        if (state === null) state = new wasm.StreamDecoder(codec, expected);
        const tail = state.finish();
        if (tail.byteLength > 0) controller.enqueue(tail);
      } finally {
        release();
      }
    },
  });
};

// Buffered fallback for codecs whose engine streaming API buffers the whole
// input or output (lzma/xz/lzma-alone/lzip, lz4/lz4hc, brotli, snappy,
// deflate64, zlib/libdeflate, ppmd, zpaq, glza, fsst, ricepp, blosc, flac).
// Collects the complete input in memory, calls the one-shot wasm codec, and
// emits the result as a single chunk. The input is capped by `maxBytes`
// (default 256 MiB; `Infinity` disables).
const bufferedTransform = (operation, codec, arg, options) => {
  const limit = resolveMaxBytes(options);
  const chunks = [];
  let total = 0;
  return new TransformStream({
    transform(chunk) {
      const bytes = toUint8Array(chunk);
      total += bytes.byteLength;
      if (total > limit) {
        throw overflowError(
          `buffered ${operation} fallback for codec '${codec}' (no incremental state)`,
          limit,
        );
      }
      chunks.push(bytes);
    },
    flush(controller) {
      const input = concatChunks(chunks);
      const value = arg === null ? undefined : arg;
      const out =
        operation === "compress"
          ? wasm.compress(input, codec, value)
          : wasm.decompress(input, codec, value);
      controller.enqueue(out);
    },
  });
};

// Web Streams adapters. Codecs with incremental engine state (gzip, deflate,
// zstd, bzip2, lzfse) are encoded/decoded through push/finish wasm states and
// emit chunks progressively with bounded per-chunk memory. Other codecs stay
// on the documented buffered one-shot fallback (whole input + output in
// memory, capped by `maxBytes`).
export const compressTransform = (codec = "zstd", level = undefined, options = undefined) => {
  const name = String(codec).toLowerCase();
  if (INCREMENTAL_ENCODERS.has(name)) {
    return incrementalEncodeTransform(name, level, options);
  }
  return bufferedTransform("compress", codec, level, options);
};

export const decompressTransform = (
  codec = "zstd",
  expectedSize = undefined,
  options = undefined,
) => {
  const name = String(codec).toLowerCase();
  if (INCREMENTAL_DECODERS.has(name)) {
    return incrementalDecodeTransform(name, expectedSize, options);
  }
  return bufferedTransform("decompress", codec, expectedSize, options);
};

export const compressStream = (
  readable,
  codec = "zstd",
  level = undefined,
  options = undefined,
) => readable.pipeThrough(compressTransform(codec, level, options));

export const decompressStream = (
  readable,
  codec = "zstd",
  expectedSize = undefined,
  options = undefined,
) => readable.pipeThrough(decompressTransform(codec, expectedSize, options));

// Archive creation buffers every entry source in memory before calling the
// one-shot wasm create_archive; total collected input is capped by
// `options.maxBytes` (default 256 MiB).
export const createArchiveStream = (entries, format = "zip", options = undefined) => {
  const limit = resolveMaxBytes(options);
  return new ReadableStream({
    async start(controller) {
      try {
        const resolved = {};
        let total = 0;
        for (const [name, source] of Object.entries(entries)) {
          const bytes = await readSource(source, limit - total);
          total += bytes.byteLength;
          resolved[name] = bytes;
        }
        controller.enqueue(wasm.create_archive(resolved, format));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
};

// Archive extraction crosses the one-shot wasm extraction boundary: the
// whole archive is collected (capped by `options.maxBytes`, default 256 MiB)
// and the extracted files are materialized before being enqueued. This is a
// streaming *interface* over a buffered boundary, not reduced peak memory.
const extractStream = (readable, sourceName, recursive, options) => {
  const limit = resolveMaxBytes(options);
  return new ReadableStream({
    async start(controller) {
      try {
        const bytes = await collectReadable(readable, limit);
        const files = recursive
          ? wasm.extraction_extract_recursive(bytes, sourceName)
          : wasm.extraction_extract(bytes, sourceName);
        for (const file of files) {
          controller.enqueue({
            path: file.path,
            content: new Uint8Array(file.content),
          });
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
};

export const extractArchiveStream = (readable, sourceName, options = undefined) =>
  extractStream(readable, sourceName, false, options);

export const extractRecursiveArchiveStream = (readable, sourceName, options = undefined) =>
  extractStream(readable, sourceName, true, options);

export const streams = {
  compress: compressStream,
  decompress: decompressStream,
  compressTransform,
  decompressTransform,
  createArchive: createArchiveStream,
  extractArchive: extractArchiveStream,
  extractRecursiveArchive: extractRecursiveArchiveStream,
};
