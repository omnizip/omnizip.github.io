---
title: "Bounded-memory streaming: a gzip writer that matches the one-shot encoder, a zstd reader that never holds the frame"
date: 2026-12-28
excerpt: "Omnizip 0.21.147 adds a streaming gzip encoder whose output is byte-identical to the one-shot encoder for any chunking, a block-level zstd decoder that streams a 100 MiB single frame under a 1 MiB window, and tar entry data offsets for mounted indices. Ruby 0.4.49 ships the same engine."
stats:
  - value: "0.21.147"
    label: "Rust crate — streaming gzip encoder, block-level zstd decoder, tar entry offsets"
  - value: "byte-identical"
    label: "GzipStreamingEncoder output vs compress, for every chunk size"
  - value: "100 MiB"
    label: "single zstd frame decoded with a 1 MiB retained window + one block in flight"
  - value: "0.4.49"
    label: "Ruby gem — same engine; the cdylib binds through the ffi gem on every engine"
---

Streaming is only useful if it changes memory, not bytes. Two pieces in
0.21.147 hold to that contract: a write-side gzip encoder that reproduces
the one-shot encoder byte for byte however the input is chunked, and a zstd
reader that decodes block by block and releases plaintext as soon as it
falls out of the back-reference window. A third exposes tar entry offsets so
a caller can build a mount index while streaming.

They are the pieces [tebako](https://github.com/tamatebako/tebako) needs to
drop `flate2`, `ruzstd` and the `tar` crate from its bundle tooling — a
hundred-megabyte image can be compressed, mounted and read without ever
being held in memory.

## What's new

- **`GzipStreamingEncoder` / `GzipWriter`** — incremental gzip output that
  equals the one-shot `compress` for every chunk size
  ([#924](https://github.com/omnizip/omnizip-rs/issues/924)).
- **`ZstdBlockStreamingDecoder` / `zstd_reader`** — decodes one block at a
  time, keeping only the window history, not the frame
  ([#923](https://github.com/omnizip/omnizip-rs/issues/923)).
- **`TarStreamReader` entry offsets** — absolute data offset and length for
  the current entry, for one-pass index building
  ([#925](https://github.com/omnizip/omnizip-rs/issues/925)).

All three landed in one release: Rust crate **0.21.147** (crates.io),
`omnizip-ffi-v0.21.147` cdylib assets, the **0.4.49** Ruby gem, PyPI 0.21.147
(15 wheels) and npm 0.21.147.

## A gzip writer that matches the one-shot encoder (#924)

```rust
use omnizip::archive_core::formats::gzip::{GzipOptions, GzipStreamingEncoder};

let mut enc = GzipStreamingEncoder::new(&GzipOptions::default());
let mut out = enc.write(&header_bytes);   // member header + first blocks
out.extend(enc.write(&payload_chunk));
out.extend(enc.finish()?);                 // final block + CRC32/ISIZE
```

`GzipWriter<W: std::io::Write>` wraps the same encoder as a
`std::io::Write` that pushes compressed bytes into an inner writer — the
shape of `flate2::write::GzEncoder`. Bytes leave the encoder while input is
still arriving, and the concatenation of everything it ever returned equals
`compress(all_input, options)` exactly.

That equality is the hard part: the streaming tokenizer keeps enough
look-ahead (a 32 KiB window, 261 bytes of look-ahead) to decide every token
the way the one-shot encoder does, and the Huffman writer holds back
exactly one block so the final-block marker lands where the one-shot
encoder puts it. The whole run holds the window, the look-ahead and at most
two blocks of tokens, whatever the input size: the test suite pushes
100 MiB through `GzipWriter` and reads it back through `gzip_reader`
without either side holding the plaintext. Compression level 6 is the
default tier, as in `compress`; `GzipStreamingEncoder::with_level` picks
another zlib tier.

## A zstd reader that never holds the frame (#923)

```rust
use omnizip::zstd::zstd_reader;

let mut r = zstd_reader(File::open("image.tar.zst")?);
std::io::copy(&mut r, &mut sink)?;        // bounded memory end to end
```

`ZstdBlockStreamingDecoder` parses frame and block headers as the
compressed bytes arrive, decodes one block at a time and hands back every
plaintext byte that has fallen out of the back-reference window. The state
it keeps is the block in flight (at most the 128 KiB block limit),
`min(Window_Size, max_window)` bytes of history and the current call's
output:

- **Window cap, lazily.** `max_window` defaults to 8 MiB. Frames whose
  declared window is larger — every single-segment frame, whose window is
  its content size — still decode: history is trimmed to the cap and only a
  match that actually reaches further fails, naming `with_max_window` to
  raise it.
- **Output cap.** A call returns at most 4 MiB before it stops consuming
  input, so a highly repetitive stream never turns one call into a giant
  allocation.
- **Checksums, incrementally.** The frame checksum is verified through a
  streaming XXH64, so a checksum mismatch is still caught on a 100 MiB
  frame that was never held in memory.

The large-frame test assembles a 100 MiB single frame from compressed, RLE
and raw blocks under a 1 MiB declared window, asserting the retained
history never exceeds that window plus one block.

## Tar entry offsets for mounted indices (#925)

After `next_entry()`, `TarStreamReader` exposes `entry_data_offset()`,
`entry_data_len()` and `stream_position()`: the absolute byte offset and
declared length of the current entry's data in the stream. The offset
accounts for GNU long-name blocks, pax extended headers and their padding,
and stays correct when an entry's body is skipped unread — exactly what a
lazily mounted filesystem needs to build its index in one pass.

## Why the memory bound is the contract

A streaming encoder that produces different bytes than the one-shot encoder is not a streaming version of it — it is a second encoder that happens to agree on some inputs, and a content-addressed store that keys blocks by digest will disagree with its own single-threaded path. The same holds on the read side: a decoder that holds the whole frame turns a bounded image into an unbounded allocation. Both pieces above are tested for the bound, not only for the bytes: the gzip suite pushes 100 MiB through the writer and reads it back through the reader without either side holding the plaintext, and the zstd large-frame test asserts the retained history never exceeds the declared window plus one block.

## How to get it

- `cargo add omnizip` — **0.21.147** on
  [crates.io](https://crates.io/crates/omnizip); the cdylib assets are on
  the `omnizip-ffi-v0.21.147` release. (0.21.146 carried only the brotli
  quality-tier notes.)
- `gem install omnizip` — **0.4.49**: the `ruby` platform gem plus
  precompiled platform gems on the 0.21.147 engine. The cdylib now binds
  through the `ffi` gem on every engine, MRI included; Fiddle is slower and
  its C extension is Ractor-unsafe, and the in-gem native extensions
  remain the direct C ABI path for speed.
- `pip install omnizip` (15 abi3 wheels) · `npm install omnizip` —
  **0.21.147**.
- GitHub release: [omnizip-ffi-v0.21.147](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.147)
- Issues: [#923](https://github.com/omnizip/omnizip-rs/issues/923) ·
  [#924](https://github.com/omnizip/omnizip-rs/issues/924) ·
  [#925](https://github.com/omnizip/omnizip-rs/issues/925)
