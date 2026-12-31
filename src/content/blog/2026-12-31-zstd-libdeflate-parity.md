---
title: "Zstd and libdeflate reach reference parity, and Zstd gets faster: 0.21.156–0.21.157"
date: 2026-12-31
excerpt: "Engine 0.21.156 and 0.21.157 close the last encoder ratio gaps: Zstd L3 and L9 now beat zstd 1.6.0 on Calgary, libdeflate L6/L9 are within 0.005% of libdeflate-gzip 1.25, and LZMA level 9 tightens toward xz -9e. Zstd decode is also ~2.7x faster and encode 1.2-1.3x faster with byte-identical output."
stats:
  - value: "0.21.157"
    label: "Rust crate — Zstd pre-split blocks, libdeflate per-block min match, LZMA level 9"
  - value: "−0.13% / −0.16%"
    label: "Zstd L3 / L9 Calgary ratio delta vs zstd 1.6.0 (was +0.71% / +0.58%)"
  - value: "+0.005% / +0.005%"
    label: "libdeflate L6 / L9 ratio delta vs libdeflate-gzip 1.25 (was +0.32% / +0.39%)"
  - value: "0.4.58"
    label: "Ruby gem with the 0.21.157 engine; PyPI and npm at 0.21.157"
---

Two engine releases close the last visible ratio gaps in the Calgary
benchmark table and make the Zstd path noticeably faster. 0.21.156
brought the Zstd speedups and a Brotli large-window correctness fix;
0.21.157 finishes the encoder work with the reference pre-block
splitter, libdeflate's per-block minimum match length, and LZMA level 9
tuning. The Ruby gem, PyPI and npm all ship the 0.21.157 engine.

## What's new

- **Zstd at reference parity, and faster** — ported Zstd's pre-parse
  block splitter and restored the reference strategy-to-split-level
  table ([#957](https://github.com/omnizip/omnizip-rs/pull/957),
  [#961](https://github.com/omnizip/omnizip-rs/pull/961)). Calgary L3
  improves from +0.71% to **−0.13%** against `zstd 1.6.0`; L9 moves from
  +0.58% to **−0.16%**. Separately, the decoder is ~2.7× faster and the
  encoder 1.2–1.3× faster with byte-identical output
  ([#955](https://github.com/omnizip/omnizip-rs/pull/955)).
- **libdeflate within 0.005% of the reference** — the lazy/lazy2 parser
  now observes block boundaries while parsing, resets literal
  frequencies at each boundary, and recalculates the minimum match
  length from the block's running literal distribution
  ([#960](https://github.com/omnizip/omnizip-rs/pull/960)). Calgary L6
  goes from +0.32% to **+0.005%** and L9 from +0.39% to **+0.005%**.
- **LZMA level 9 matches `xz -9e`'s nice length** — level 9 now uses
  `nice_len = 273` ([#958](https://github.com/omnizip/omnizip-rs/pull/958)),
  moving Calgary L9 from 852,840 B (+0.26% vs xz) to 851,764 B
  (**+0.14%**).
- **Brotli q10/q11 continuation fix** — a large-window continuation
  chunk could reuse a stale short distance-code hint from the previous
  chunk and decode wrong bytes. The hint is now validated against the
  repcode buffer (or resolved fresh), with regression tests for both
  paths ([#954](https://github.com/omnizip/omnizip-rs/pull/954)).

## Zstd pre-parse block splitting

Zstd's block splitter decides the next block size from a cheap
statistical fingerprint of the input before parsing it, so
heterogeneous content gets smaller blocks with separate entropy tables
while homogeneous content keeps full 128 KiB blocks. The port follows
`zstd_preSplit.c`:

- **`fromBorders`** (split level 0, Fast) compares byte histograms of
  the first, middle and last 512 bytes of a full block and returns
  32, 64, 96 or 128 KiB. The first block of a frame is never split
  because the savings gate requires at least 3 bytes of verified
  savings.
- **`byChunks`** (split levels 1–4) hashes 2-byte grams at a
  level-dependent sampling rate over 8 KiB chunks and ends the block at
  the first chunk whose distribution diverges from the accumulated
  past distribution. The levels are 43/8, 11/9, 5/10 and 1/10 for
  `(sampling_rate, hash_log)`.

The strategy-to-level table is the reference `splitLevels[]` array
`{0, 0, 1, 2, 2, 3, 3, 4, 4, 4}` indexed by `ZSTD_strategy`:
Fast uses `fromBorders`; DoubleFast uses `byChunks` level 0,
Greedy/Lazy level 1, Lazy2/Btlazy2 level 2, and
Btopt/Btultra/Btultra2 level 3. Restoring that table matters most at
level 3, where the default DoubleFast strategy had been falling back
to the coarser border heuristic.

Level 3 now produces 1,051,140 bytes against `zstd -3`'s 1,052,490
(−0.13%). Level 9 produces 966,097 against 967,667 (−0.16%); level 15
saves 4.5% against the reference, and L1 stays within +0.11%. Block
size is now the spec's full 128 KiB, matching the reference
pre-splitter's input requirement.

## libdeflate's per-block minimum match length

libdeflate chooses a minimum match length from how many distinct
literals the data uses: data with few literals gets cheap literal codes
and a higher threshold, while data with many literals benefits from
short matches. The previous encoder computed that threshold once from
the first 4 KiB of the entire input and never revisited it. On Calgary
`pic`, which opens with a single repeated byte, the threshold stayed
at 9 for the whole 513 KiB file — costing about 1.7 KiB, almost the
entire remaining libdeflate gap.

The parser now mirrors libdeflate's block-driven lazy/lazy2 loop. Split
observations accumulate as tokens are produced; at each block boundary
literal frequencies reset, the threshold is re-estimated from the new
block's first 4 KiB, and during the block it is recomputed every
~10 KiB from the literals actually chosen (ignoring literals below
1/1024 of the block's literal count). Dynamic-Huffman emission uses
the boundaries observed by the parser instead of re-planning them from
the finished token stream.

Every Calgary file is now within 14 bytes of `libdeflate-gzip`: the
18-file total is 1,057,803 bytes at L6 (reference 1,057,752) and
1,044,632 at L9 (reference 1,044,583), both +0.005%.

## Calgary corpus, before and after

Concatenated 18-file Calgary stream, 3,251,493 bytes. Raw codec sizes
for libdeflate; full xz/Zstd frames for those codecs. References are
`zstd 1.6.0`, `libdeflate-gzip 1.25` and `xz 5.8.4`.

| Codec | Level | Before | After | Reference | Delta after |
|---|---|---:|---:|---:|---:|
| LZMA | 9 | 852,840 B | 851,764 B | 850,592 B | +0.14% |
| Zstd | 3 | 1,059,987 B | 1,051,140 B | 1,052,490 B | −0.13% |
| Zstd | 9 | 973,306 B | 966,097 B | 967,667 B | −0.16% |
| Zstd | 19 | 892,526 B | 892,070 B | 892,465 B | −0.04% |
| libdeflate | 6 | 1,061,169 B | 1,057,803 B | 1,057,752 B | +0.005% |
| libdeflate | 9 | 1,048,608 B | 1,044,632 B | 1,044,583 B | +0.005% |

All rows round-trip and every encoder remains deterministic.

## How to get it

1. Rust: `cargo add omnizip@0.21.157`.
2. Python: `pip install omnizip==0.21.157` (15 wheels published on PyPI).
3. JavaScript: `npm install omnizip@0.21.157`.
4. Ruby: `gem install omnizip -v 0.4.58` — platform gems carry the
   `0.21.157` cdylib and native extensions.
5. Source: PRs
   [#957](https://github.com/omnizip/omnizip-rs/pull/957),
   [#961](https://github.com/omnizip/omnizip-rs/pull/961),
   [#960](https://github.com/omnizip/omnizip-rs/pull/960),
   [#958](https://github.com/omnizip/omnizip-rs/pull/958),
   [#955](https://github.com/omnizip/omnizip-rs/pull/955) and
   [#954](https://github.com/omnizip/omnizip-rs/pull/954); the engine
   release is
   [v0.21.157](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.157).
