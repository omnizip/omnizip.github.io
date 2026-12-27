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

Streaming is only useful if it changes memory, not bytes. Two pieces
land in 0.21.147 with that contract: a write-side gzip encoder that
reproduces the one-shot encoder byte for byte however the input is
chunked, and a zstd reader that decodes block by block and releases
plaintext as soon as it falls out of the back-reference window. A third
exposes tar entry offsets so a caller can build a mount index while
streaming. They are the pieces tebako needs to drop flate2, ruzstd and
the tar crate from its bundle tooling.

## A gzip writer that matches the one-shot encoder (#924)

```rust
use omnizip::archive_core::formats::gzip::{GzipOptions, GzipStreamingEncoder};

let mut enc = GzipStreamingEncoder::new(&GzipOptions::default());
let mut out = enc.write(&header_bytes);   // member header + first blocks
out.extend(enc.write(&payload_chunk));
out.extend(enc.finish()?);                 // final block + CRC32/ISIZE
```

`GzipWriter<W: std::io::Write>` wraps the same encoder as a
`std::io::Write` that pushes compressed bytes into an inner writer —
the shape of `flate2::write::GzEncoder`. Bytes leave the encoder while
input is still arriving, and the concatenation of everything it ever
returned equals `compress(all_input, options)` exactly.

That equality is the hard part. The streaming LZ77 tokenizer keeps a
32 KiB window and 261 bytes of look-ahead (a match reads 258 bytes
forward, covered positions are inserted three bytes past the match end),
with the hash chain in a 64 KiB ring indexed by absolute position. With
that look-ahead it decides every token the way the one-shot
`collect_tokens_with` does, so the token stream is a pure function of
the input bytes. The dynamic-Huffman writer then emits every full
16,383-token block the moment the next token arrives and holds exactly
one block back, so `BFINAL=1` lands on the same block the one-shot
encoder marks final. CRC32 and ISIZE are folded in per chunk. Inputs
under 32 bytes take the same stored-block fallback `compress` uses.

The whole run holds the 32 KiB window, the look-ahead and at most two
blocks of tokens, whatever the input size: the test suite pushes
100 MiB through `GzipWriter` and reads it back through `gzip_reader`
without either side holding the plaintext. Compression level 6 is the
default tier, as in `compress`; `with_level` picks another zlib tier.

## A zstd reader that never holds the frame (#923)

```rust
use omnizip::zstd::zstd_reader;

let mut r = zstd_reader(File::open("image.tar.zst")?);
std::io::copy(&mut r, &mut sink)?;        // bounded memory end to end
```

`ZstdBlockStreamingDecoder` implements `StreamingDecoder`: it parses
frame and block headers as the compressed bytes arrive, decodes one
block at a time and hands back every plaintext byte that has fallen out
of the frame's back-reference window. The state it keeps is the block
in flight (at most the 128 KiB block limit), `min(Window_Size,
max_window)` bytes of history and the current call's output:

- **Window cap, lazily.** `max_window` defaults to 8 MiB. Frames whose
  declared `Window_Size` is larger — every single-segment frame, whose
  window is its content size — are still decoded: history is trimmed to
  the cap and only a match that actually reaches further fails, with an
  error that names `with_max_window`. `--long` frames raise the cap.
- **Output cap.** A call returns at most 4 MiB before it stops
  consuming input; the rest of the buffered input waits for the next
  call, so an RLE-heavy stream (12 KiB of compressed bytes expanding to
  390 MiB) never turns one `write` into a gigabyte allocation.
- **Checksums, incrementally.** The frame checksum is verified through
  a streaming XXH64 (new in `omnizip::codecs::xxhash`), so
  `frame checksum mismatch` is still reported on a 100 MiB frame that
  was never held in memory.
- **Errors keep their names.** `stream ends mid-frame`, `truncated raw
  block`, `reserved block type`, `invalid ZSTD magic` all surface as
  before. Multi-frame and skippable streams keep working; `decode_stream`
  and `IncrementalDecoder` are unchanged.

The large-frame test assembles a 100 MiB single frame from compressed,
RLE and raw blocks under a 1 MiB declared window and asserts the
retained history never exceeds that window plus one block, with the
checksum verified over the whole frame.

## Tar entry offsets for mounted indices (#925)

After `next_entry()`, `TarStreamReader` now exposes
`entry_data_offset()`, `entry_data_len()` and `stream_position()`: the
absolute byte offset and declared length of the current entry's data in
the stream. The offset accounts for GNU long-name blocks, pax extended
headers and their padding and base-256 size fields, and stays correct
when an entry's body is skipped unread — the forward cursor a lazily
mounted filesystem needs to build its index in one pass.

## Releases

- `omnizip` 0.21.147 on crates.io; `omnizip-ffi-v0.21.147` carries the
  matching cdylib tarballs. (0.21.146 carried only the brotli
  quality-tier notes.)
- Ruby gem 0.4.49 — the `ruby` platform gem plus precompiled platform
  gems on the 0.21.147 engine. The cdylib now binds through the ffi gem
  on every engine, MRI included: Fiddle is slower and its C extension
  is Ractor-unsafe, and the in-gem native extensions remain the direct
  C ABI path for speed.
- `omnizip` 0.21.147 on PyPI (15 abi3 wheels) and npm.
