---
title: "Calgary against the reference tools — omnizip-rs at parity on every codec"
date: 2026-12-18
excerpt: "We ran the five everyday codecs over the 3.25 MB Calgary corpus and put the reference CLIs beside them on the same machine: LZMA within 0.3% of xz -9e, zstd -19 within 0.04%, bzip2 level 9 matching to 81 bytes, and deflate and Brotli q9 slightly smaller than gzip -9 and the Brotli reference. Exact bytes, the encoder speedups behind them, and the caveats."
stats:
  - value: "0.2726"
    label: "LZMA L9 ratio — xz -9e is 0.2718"
  - value: "0.2834"
    label: "ZSTD L19 ratio — zstd -19 is 0.2833"
  - value: "2.8×"
    label: "faster bzip2 BWT (single-pass counting sort)"
  - value: "2.4×"
    label: "faster deflate L9 (one LZ77 parse, two emitters)"
---

## The question again

The [first system-tools comparison](/blog/2026-08-24-omnizip-vs-system-tools)
was run on enwik8 at 100 MB, when the ZSTD ultra tiers were still on the
roadmap and bzip2 was sorting BWT rank pairs with a comparison sort. Most of
that gap has since closed. So we re-ran the comparison on a smaller, classic
corpus that is quick to reproduce: **Calgary** — 18 files, 3,251,493 bytes —
compressing each file individually and summing the output.

Method: Apple M1 Max, release build, single thread,
[`omnizip-bench`](https://github.com/omnizip/omnizip-rs) on one side and the
reference CLIs on the other. Every omnizip-rs row also asserts a
byte-identical double-encode and a clean round trip. Byte counts and ratios
are exact and deterministic.

## The table

| Codec (level) | omnizip-rs ratio | omnizip-rs bytes | Reference CLI | Reference ratio | Reference bytes | Delta |
|---|---:|---:|---|---:|---:|---:|
| LZMA (9) | 0.2726 | 886,316 | `xz -9e` | 0.2718 | 883,896 | +0.3% |
| ZSTD (19) | 0.2834 | 921,403 | `zstd -19` | 0.2833 | 921,073 | +0.04% |
| bzip2 (9) | 0.2665 | 866,582 | `bzip2 -9` | 0.2665 | 866,501 | +81 B |
| Deflate (9) | 0.3258 | 1,059,219 | `gzip -9` | 0.3260 | 1,059,982 | −0.07% |
| Brotli (9) | 0.2953 | 960,205 | `brotli -q 9` | 0.2954 | 960,391 | −0.02% |

Read it row by row:

- **LZMA** is 0.3% larger than `xz -9e` — 2,420 bytes across the corpus.
- **ZSTD level 19** is 330 bytes behind `zstd -19` (0.04%), after the
  optimal-parsing work that put every zstd level 8–22 on the price-parse DP.
- **bzip2** lands 81 bytes over `bzip2 -9`: the same ratio to four decimal
  places.
- **Deflate** and **Brotli q9** are both slightly *smaller* than the reference
  tools on this corpus — 763 bytes and 186 bytes respectively.

Reference versions: xz 5.8.4, zstd 1.6.0, Apple gzip 428, bzip2 1.0.8,
brotli 1.2.1.

## The encoders got faster this week, too

The ratio is only half the story. Three of these codecs also got
substantially faster:

- **bzip2 BWT — 2.8× faster.** The Burrows-Wheeler transform was still
  doing a comparison sort of rank pairs. It now runs a single-pass
  cyclic-shift counting sort over `u32` buffers. Calgary L9: 2.03 s → 0.73 s,
  output unchanged at 866,582 bytes (0.2665).
- **Deflate L9 — 2.4× faster.** The dynamic- and fixed-Huffman candidates
  were each re-running the match finder for the same input. One LZ77 parse
  now feeds both emitters, and match lengths compare eight bytes at a time.
  Calgary L9: 7.40 s → 3.03 s (L6: 2.50 s → 1.70 s), sizes unchanged.
- **Brotli q9** closed its small-input Calgary gap using the reference H5
  hasher shape: 977,377 → 960,205 bytes (0.2953), against the reference CLI's
  960,391. Earlier in the week the quality tiers were restored (q2–9 greedy,
  q10–11 HQ contest) after the q2–q11 fragment routing had flattened them,
  and `BrotliOptions` now returns explicit errors instead of silently
  ignoring out-of-range quality, window or dictionary inputs.

## One correctness fix worth naming: FLAC partition order

The week also surfaced an encoder/decoder agreement bug in `omnizip-flac`
(#831). FLAC requires a residual's partition order to divide the frame's
block size, so every partition holds exactly
`block_size >> partition_order` samples. The encoder emitted a non-zero
partition order for the last, short block of a stream — 3,307 frames with a
256-sample block size leaves a 235-sample tail, which no partition count
above 1 divides — and its decoder used a ceiling division and accepted the
same invalid partition.

Now the encoder falls back to partition order 0 for a tail block that cannot
be divided, the decoder rejects a partition order that does not divide the
block size (and a partition smaller than the predictor order), and a
truncated stream is an error rather than a silently partial PCM buffer. The
fix carries round-trip and truncation tests in the FLAC crate. More on the
engine wiring in
[the magnus seam post](/blog/2026-12-18-magnus-seam-and-flac-fix).

## Honest caveats

- Different encoders make different valid choices: our output and the
  reference tools' are not byte-identical. Byte-identity is a Ruby↔Rust
  property, enforced by the differential CI gate on the shared fixture
  corpus.
- Ratios and byte counts are exact. Timings are directional — one shared
  machine, in-process codec calls versus CLI process overhead.
- Reproduce it: `cargo run -p omnizip-bench --release -- --corpus calgary`
  (or pick codecs: `--codec lzma,zstd,bzip2,deflate,brotli --level 9,19`).

## Get it

- Codec crates: crates.io at **0.21.127** (`cargo add omnizip-lzma`)
- Product page: [/rust](/rust) — the crate map, the format registry and the
  Calgary parity table
- Earlier benchmark write-ups:
  [the enwik8 launch table](/blog/2026-08-23-omnizip-rs-announcement) and
  [system tools vs omnizip-rs on enwik8](/blog/2026-08-24-omnizip-vs-system-tools)
