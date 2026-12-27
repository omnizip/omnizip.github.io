---
# ARCHIVED — not in the blog collection. This note was folded into
# /blog/2026-12-24-codecs-reach-parity ("Deflate64 reaches 7-Zip parity");
# the original URL redirects there. Kept verbatim, never deleted.
title: "Deflate64 matches 7-Zip, plus resumable DEFLATE and streaming readers"
date: 2026-12-24
excerpt: "Omnizip 0.21.141 brings Deflate64 creation to parity with 7-Zip 26.00 (Calgary 0.3013 at L6/L9), adds checkpointable raw-DEFLATE decoding for zran-style random access, and exposes streaming TAR, ZIP, gzip and raw-DEFLATE readers over Read/Seek without loading whole archives. Ruby 0.4.40 ships the same engine."
stats:
  - value: "0.21.141"
    label: "Rust crate — Deflate64 parity, resumable DEFLATE, streaming readers"
  - value: "0.3013"
    label: "Deflate64 Calgary ratio at L6/L9 (7zz L6: 0.3040, L9: 0.3011)"
  - value: "−7.9%"
    label: "Deflate64 L9 size on Calgary vs 0.21.139 (1,063,580 → 979,662 bytes)"
  - value: "0.4.40"
    label: "Ruby gem — ruby platform gem with the 0.21.141 engine; platform gems from 0.4.41"
---

## Deflate64 reaches 7-Zip parity (#898)

On the 3,251,493-byte concatenated Calgary corpus:

| level | omnizip 0.21.139 | omnizip 0.21.141 | 7-Zip 26.00 |
|---|---|---|---|
| L1 | 1,091,112 (0.3356) | 1,061,214 (0.3264) | 1,087,506 (0.3345) |
| L6 | 1,063,983 (0.3272) | 979,662 (0.3013) | 988,470 (0.3040) |
| L9 | 1,063,580 (0.3271) | 979,662 (0.3013) | 979,189 (0.3011) |

Levels 4–9 now run a BT4 match finder with a two-pass, block-local
dynamic-programming parser, sharing one BT4 walk across block boundaries
so matches still reach into earlier blocks. Blocks are chosen adaptively
by a DP over 4 KiB byte units minimising estimated per-block Huffman cost
plus header cost; every decision uses an integer Q16 log2 model (no
floating point), so output stays byte-identical across platforms. The
wire writer emits multiple dynamic Deflate64 blocks and 7-Zip extracts
the result byte-for-byte. Levels remain non-increasing (L0 0.3313,
L1–3 0.3264, L4–9 0.3013).

## Resumable raw-DEFLATE decoding (#894)

`RawDeflateDecoder` is an incremental RFC 1951 state machine with
transactional symbol/header parsing, a 32 KiB history ring, and cloneable
`RawDeflateSnapshot` checkpoints at any input/output offset (bit position,
pending match, history window). `from_snapshot` resumes from the exact
checkpoint — the zran pattern for gzip random access — and output matches
whole-stream `inflate` byte-for-byte across arbitrary input and output
chunk sizes.

## Streaming readers over Read/Read+Seek (#895)

New bounded-memory entry points let lazy-mount consumers avoid loading
archives into memory:

- `RawDeflateStreamingDecoder` and `raw_deflate_reader()` — incremental
  raw-DEFLATE `write`/`finish` plus a `std::io::Read` adapter.
- `GzipStreamingDecoder` and `gzip_reader()` — multi-member gzip with
  optional header fields and CRC32/ISIZE verification.
- `TarStreamReader<R: Read>` — `next_entry()` yields metadata while the
  reader's `Read` impl streams the current entry body; unread bodies and
  padding are skipped on advance, with GNU long names/links and pax
  records handled.
- `ZipStreamReader<R: Read + Seek>` — parses the central directory
  (including ZIP64) by seeking and returns per-entry incremental
  `ZipEntryStream` readers for STORE/DEFLATE entries (CRC verified at
  EOF); other methods and encrypted entries fall back through
  `read_entry()`.

## Releases

- `omnizip` 0.21.141 on crates.io (0.21.140 shipped the same features; 0.21.141
  fixes a trimmed-feature build regression by moving `RawDeflateStreamingDecoder`
  under `libdeflate` so the wasm feature set compiles without the `deflate`
  feature); `omnizip-ffi-v0.21.141` tagged the cdylib line, with the complete
  platform tarball set following in `omnizip-ffi-v0.21.143` and every later
  release.
- Ruby gem 0.4.40 — ruby platform gem on RubyGems; the 11 platform gems shipped
  with 0.4.41 on the 0.21.143 engine and every later gem.
- `omnizip` 0.21.143 and later on PyPI and npm — the same Deflate64,
  resumable-DEFLATE and streaming-reader code.

The SOTA gaps still tracked from the benchmark dataset are #897 (PPMd7),
#900 (standard ZPAQ), #901 (GLZA encoder speed), and #902 (LZMA/xz warm-start
seeded match finder); #899 (FLAC) closed in 0.21.142.

## Get it

- `cargo add omnizip` — [omnizip.org/rust](/rust)
- `gem install omnizip` · `pip install omnizip` · `npm install omnizip` —
  the current releases carry the fix
- Benchmark context: [every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks) ·
  [omnizip.org/benchmarks](/benchmarks)
