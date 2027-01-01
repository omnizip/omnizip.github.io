import init, * as wasm from "./omnizip_wasm.js";

export default init;
export * from "./omnizip_wasm.js";

export const extraction = {
  detect: wasm.extraction_detect,
  extract: wasm.extraction_extract,
  extractRecursive: wasm.extraction_extract_recursive,
};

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

const collectReadable = async (readable) => {
  if (!readable || typeof readable.getReader !== "function") {
    throw new TypeError("expected a ReadableStream");
  }
  const reader = readable.getReader();
  const chunks = [];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value !== undefined && value !== null) {
        chunks.push(toUint8Array(value));
      }
    }
  } finally {
    reader.releaseLock();
  }
  return concatChunks(chunks);
};

const readSource = async (source) => {
  if (source instanceof Uint8Array) return source;
  if (ArrayBuffer.isView(source) || source instanceof ArrayBuffer) {
    return toUint8Array(source);
  }
  if (source && typeof source.getReader === "function") {
    return collectReadable(source);
  }
  if (source && typeof source[Symbol.asyncIterator] === "function") {
    const chunks = [];
    for await (const chunk of source) {
      chunks.push(toUint8Array(chunk));
    }
    return concatChunks(chunks);
  }
  throw new TypeError(
    "archive entry source must be Uint8Array, ArrayBuffer, " +
      "ReadableStream or AsyncIterable",
  );
};

// Web Streams adapters. The wasm engine exposes one-shot compress,
// decompress and archive operations, so these transforms buffer the
// complete input in memory before calling it; they add Web Streams
// piping/backpressure semantics over fetch/File/async-iterable sources,
// not incremental codec state or reduced peak memory.
export const compressTransform = (codec = "zstd", level = undefined) => {
  const chunks = [];
  return new TransformStream({
    transform(chunk) {
      chunks.push(toUint8Array(chunk));
    },
    flush(controller) {
      const input = concatChunks(chunks);
      controller.enqueue(wasm.compress(input, codec, level));
    },
  });
};

export const decompressTransform = (codec = "zstd", expectedSize = undefined) => {
  const chunks = [];
  return new TransformStream({
    transform(chunk) {
      chunks.push(toUint8Array(chunk));
    },
    flush(controller) {
      const input = concatChunks(chunks);
      controller.enqueue(wasm.decompress(input, codec, expectedSize));
    },
  });
};

export const compressStream = (readable, codec = "zstd", level = undefined) =>
  readable.pipeThrough(compressTransform(codec, level));

export const decompressStream = (
  readable,
  codec = "zstd",
  expectedSize = undefined,
) => readable.pipeThrough(decompressTransform(codec, expectedSize));

export const createArchiveStream = (entries, format = "zip") =>
  new ReadableStream({
    async start(controller) {
      try {
        const resolved = {};
        for (const [name, source] of Object.entries(entries)) {
          resolved[name] = await readSource(source);
        }
        controller.enqueue(wasm.create_archive(resolved, format));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });

const extractStream = (readable, sourceName, recursive) =>
  new ReadableStream({
    async start(controller) {
      try {
        const bytes = await collectReadable(readable);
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

export const extractArchiveStream = (readable, sourceName) =>
  extractStream(readable, sourceName, false);

export const extractRecursiveArchiveStream = (readable, sourceName) =>
  extractStream(readable, sourceName, true);

export const streams = {
  compress: compressStream,
  decompress: decompressStream,
  compressTransform,
  decompressTransform,
  createArchive: createArchiveStream,
  extractArchive: extractArchiveStream,
  extractRecursiveArchive: extractRecursiveArchiveStream,
};
