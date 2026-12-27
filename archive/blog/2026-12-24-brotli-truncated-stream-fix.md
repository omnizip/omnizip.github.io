---
# ARCHIVED — not in the blog collection. This note was folded into
# /blog/2026-12-24-codecs-reach-parity ("A Brotli truncation guard from the
# nightly fuzzer"); the original URL redirects there. Kept verbatim, never deleted.
title: "Brotli truncation guard: stopping the nightly fuzz timeout"
date: 2026-12-24
excerpt: "Issue #908's 11-byte fuzz artifact declared a 45,057-byte Huffman metablock; once the bitstream ran out, zero-filled reads kept producing zero-length dictionary transforms and the decoder spun forever. Omnizip 0.21.143 rejects consumed bits past the input in the metablock and command loops and pins the exact artifact as a regression test."
stats:
  - value: "0.21.143"
    label: "Rust crate patch — brotli decoder truncation guard and regression test"
  - value: "11 bytes"
    label: "Fuzz artifact declaring mlen=45057; previously timed out after 10s in dictionary_lookup"
  - value: "108"
    label: "brotli unit tests passing, including the exact-artifact regression"
---

## What the fuzzer found

The nightly `brotli_decode_no_panic` run reported a timeout rather than a
panic. The 11-byte artifact `00 00 0b 00 54 7a 52 0c 12 2c 2c` passes the
frame header and declares a Huffman-coded metablock with `mlen = 45057`.

Once the bitstream is exhausted, the decoder's `BitReader` returns zero bits
by design (so truncated headers can still be parsed leniently). On this
input, those phantom zeros decode as valid command symbols whose copy is a
static-dictionary transform. `dictionary_lookup` legitimately returns `Some`
for an empty transform result when `distance_code > 120`, so the command loop
made no output progress and re-entered `dictionary_lookup` forever until
libFuzzer's 10-second timeout fired.

## The fix

- The outer metablock loop now rejects a metablock header whose parse
  consumed bits past the input (`bit_pos > input_len * 8`).
- Both compressed-metablock command loops (the trivial single-tree fast path
  and the full multi-tree path) return `"truncated brotli stream"` once
  consumed bits exceed the input, instead of decoding phantom zero symbols
  indefinitely.
- `rejects_truncated_stream_instead_of_spinning` feeds the exact artifact
  bytes to both `decoder::decode` and `BrotliCodec::decompress` and asserts
  an error — the test would hang if the guard regresses.

Valid streams are unaffected: the entire brotli test suite (108 tests,
including multi-metablock and reference-encoded streams) passes.

## Releases

- `omnizip` 0.21.143 on crates.io; `omnizip-ffi-v0.21.143` carries the
  platform cdylib tarballs.
- Ruby gem 0.4.41 and later — ruby plus 11 precompiled platform gems — and
  PyPI/npm `omnizip` 0.21.143 ship the same engine.

## Get it

- `cargo add omnizip` — [omnizip.org/rust](/rust)
- `gem install omnizip` · `pip install omnizip` · `npm install omnizip` —
  the current releases carry the guard
- Benchmark context: [every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks) ·
  [omnizip.org/benchmarks](/benchmarks)
