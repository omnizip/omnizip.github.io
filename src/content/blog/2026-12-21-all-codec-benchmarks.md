---
title: "Every codec against the competition: the 2026-12-21 all-codec benchmark"
date: 2026-12-21
excerpt: "All 29 measured codec configurations of omnizip ran against the reference CLIs on one Calgary stream. LZMA, zstd, Brotli, Deflate, bzip2, libdeflate, LZ4 and LZ4HC land within 0.01–2% of their reference sizes. PPMd7, Deflate64, ZPAQ, GLZA and FLAC are measured, public, and still behind — here is the full table and the honest gaps."
stats:
  - value: "29"
    label: "codec configurations vs reference CLIs on one Calgary stream (3,251,493 bytes)"
  - value: "0.01–0.26%"
    label: "ratio delta for lzma L9, zstd L19, brotli q11, bzip2 L9 vs their CLIs"
  - value: "13.5–68%"
    label: "remaining ratio gaps: Deflate64, PPMd7 (and ZPAQ's simplified module)"
  - value: "2"
    label: "new omnizip-bench modes: --compare and --max-bytes"
---

The [per-file Calgary run](/blog/2026-12-18-compression-benchmarks) compared
one codec at a time, on a spread of levels, and left PPMd, Deflate64, ZPAQ and
the FLAC encoder as named gaps. This run closes the *coverage* question: every
codec the benchmark knows about, on the same input stream, beside every
reference CLI that exists for it. The output is now also a permanent page:
[omnizip.org/benchmarks](/benchmarks), with the raw table, speeds, tool
versions and reproduce commands.

> **Update 2026-12-22:** the PPMd7/PPMd8, Deflate64 and FLAC gaps below are
> fixed (and the numbers refreshed) — see
> [Closing the codec gaps](/blog/2026-12-22-codec-gaps-closed).

## Method

- Corpus: the 18 Calgary files (3,251,493 bytes) concatenated into one stream,
  so every codec sees the same bytes. One run per case: ratios and byte counts
  are exact and deterministic, timings are directional on a shared machine.
- Reference tools: xz 5.8.4, zstd 1.6.0, brotli 1.2.1, Apple gzip 428, bzip2
  1.0.8, lz4 1.11.1, libdeflate-gzip 1.25, 7zz 26.00, flac 1.5.0. Reference
  throughput includes CLI process startup.
- Machine: Apple M1 Max (10 cores, arm64), macOS 14.1.1, rustc 1.98.0, release
  build, single thread. Reproduce with
  `cargo run -p omnizip-bench --release -- --compare --corpus calgary`.

## The table

| Codec | Level | omnizip ratio | ref ratio | Δ ratio | omni enc | ref enc | omni dec | ref dec | Reference |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| lzma | 6 | 0.2623 | 0.2622 | +0.03% | 1.3 | 1.6 | 19.7 | 58.7 | xz -6 |
| lzma | 9 | 0.2623 | 0.2616 | +0.26% | 2.0 | 1.2 | 47.5 | 53.9 | xz -9e |
| zstd | 3 | 0.3260 | 0.3237 | +0.71% | 88.7 | 115.9 | 144.5 | 281.2 | zstd -3 |
| zstd | 9 | 0.2993 | 0.2976 | +0.58% | 23.4 | 33.0 | 151.5 | 158.2 | zstd -9 |
| zstd | 19 | 0.2745 | 0.2745 | +0.01% | 1.4 | 2.3 | 182.6 | 293.8 | zstd -19 |
| brotli | 6 | 0.2936 | 0.2942 | −0.20% | 8.9 | 29.0 | 92.6 | 91.9 | brotli -q 6 |
| brotli | 11 | 0.2649 | 0.2649 | −0.02% | 0.35 | 0.51 | 84.3 | 160.6 | brotli -q 11 |
| deflate | 6 | 0.3279 | 0.3281 | −0.05% | 17.4 | 19.3 | 101.0 | 180.7 | gzip -6 |
| deflate | 9 | 0.3254 | 0.3256 | −0.04% | 9.4 | 11.2 | 114.3 | 248.8 | gzip -9 |
| libdeflate | 6 | 0.3279 | 0.3253 | +0.80% | 17.3 | 53.4 | 166.1 | 330.5 | libdeflate-gzip -6 |
| libdeflate | 9 | 0.3254 | 0.3213 | +1.30% | 9.1 | 26.7 | 155.5 | 129.2 | libdeflate-gzip -9 |
| deflate64 | 6 | 0.3451 | 0.3040 | +13.52% | 6.0 | 4.5 | 58.6 | 175.3 | 7zz zip Deflate64 |
| deflate64 | 9 | 0.3451 | 0.3011 | +14.60% | 4.1 | 1.0 | 102.1 | 90.6 | 7zz zip Deflate64 |
| bzip2 | 6 | 0.2778 | 0.2777 | +0.04% | 16.0 | 11.6 | 22.7 | 31.4 | bzip2 -6 |
| bzip2 | 9 | 0.2738 | 0.2737 | +0.03% | 13.9 | 14.4 | 18.4 | 25.5 | bzip2 -9 |
| lz4 | 1 | 0.5179 | 0.5160 | +0.37% | 343 | 199 | 466 | 210 | lz4 -1 |
| lz4hc | 9 | 0.3890 | 0.3811 | +2.05% | 10.4 | 28.5 | 417 | 322 | lz4 -9 |
| ppmd7 | 6 | 0.3245 | 0.2579 | +25.82% | 1.6 | 4.6 | 0.32 | 4.1 | 7zz PPMd |
| ppmd7 | 9 | 0.4118 | 0.2452 | +67.95% | 0.34 | 5.2 | 0.47 | 4.4 | 7zz PPMd |
| snappy | 1 | 0.4848 | — | — | 166 | — | 323 | — | — |
| ppmd8 | 6 | 0.3397 | — | — | 0.47 | — | 0.42 | — | — |
| ppmd8 | 9 | 0.4242 | — | — | 0.31 | — | 0.39 | — | — |
| zpaq | 1 | 0.5964 | — | — | 0.37 | — | 0.48 | — | — |
| zpaq | 3 | 0.5231 | — | — | 0.33 | — | 0.38 | — | — |
| zpaq | 5 | 0.5231 | — | — | 0.33 | — | 0.39 | — | — |
| glza | 1 | 0.4295 | — | — | 0.0015 | — | 40.1 | — | — |
| fsst | 1 | 1.0301 | — | — | 0.49 | — | 258 | — | — |
| ricepp | 1 | 0.8992 | — | — | 225 | — | 209 | — | — |
| blosc | 1 | 0.8009 | — | — | 409 | — | 560 | — | — |

Ratios are `compressed / original`, so lower is better; speeds are
MiB/s. glza was measured on the first 32 KiB of the stream (the encoder is too
slow for the full corpus — see gaps), ricepp on the first 3,251,492 bytes (an
even length — the codec is a 16-bit pixel transform), fsst is a symbol-table
transform rather than a standalone compressor, and blosc is a BLOSC2 container.

## Audio: FLAC vs libFLAC

FLAC's input is a deterministic 20-second 16-bit stereo 44.1 kHz synthetic PCM
stream (3,528,000 bytes), not a general byte corpus. The omnizip FLAC encoder is
level-independent; the reference rows are `flac -5` and `flac -8` on the same
samples.

| Codec | Reference | omnizip ratio | ref ratio | Δ ratio | omni enc | ref enc | omni dec | ref dec |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| flac | flac -5 | 0.5424 | 0.5138 | +5.56% | 1.9 | 70.2 | 50.0 | 120.1 |
| flac | flac -8 | 0.5424 | 0.5073 | +6.90% | 1.9 | 33.0 | 50.0 | 113.7 |

## What is at parity

- **LZMA** L9 is within +0.26% of `xz -9e` (and L6 within +0.03% of `xz -6`);
  encode throughput on the concatenated stream was measured *faster* than
  xz at L9 (2.0 vs 1.2 MiB/s) and decode within 12% (47.5 vs 53.9 MiB/s).
- **zstd** L19 is +0.01% (0.2745 vs 0.2745); L9 is +0.58% and L3 +0.71%.
- **Brotli** q11 is −0.02% (ours is a tiny bit smaller) and q6 −0.20%.
- **Deflate** L6/L9 are −0.05% / −0.04% of Apple gzip. libdeflate matches the
  sizes of gzip closely (+0.80% / +1.30% vs `libdeflate-gzip`).
- **bzip2** L6/L9 are +0.04% / +0.03%.
- **LZ4** fast is +0.37% of `lz4 -1` and 1.7× faster to encode; LZ4HC is +2.05%
  of `lz4 -9`.

## The honest gaps

1. **PPMd7 is 26–68% behind 7-Zip's PPMd** (0.3245 vs 0.2579 at L6; 0.4118 vs
   0.2452 at L9). Level 9 (order 6) is *worse* than level 6 (order 4), while
   7-Zip's order-6 PPMd is its best result — a defect in the higher-order model
   path, not just a missing optimization. Decode is an order of magnitude slower
   (0.3–0.5 vs 4.1–4.4 MiB/s). PPMd8 has the same shape and no reference CLI.
2. **Deflate64 is 13.5–14.6% larger than 7-Zip's Deflate64** (0.3451 vs
   0.3040/0.3011). Note the 7zz size includes the zip container, so the real
   gap is even slightly larger.
3. **ZPAQ is a simplified custom module** (0.52 at L3/L5, ~0.3–0.4 MiB/s) — it
   does not implement the full ZPAQ standard, so no reference comparison is
   possible yet. Levels 3 and 5 produce the same ratio.
4. **GLZA encodes at ~0.0015 MiB/s** (a 32 KiB prefix took minutes) — it is
   correct and decodes at 40 MiB/s, but the encoder is not usable on
   corpus-size inputs.
5. **FLAC** is +5.6% / +6.9% larger than libFLAC and its encoder runs at ~4% of
   `flac -5`'s speed (1.9 vs 70.2 MiB/s); decode is 42% of libFLAC's (50 vs 120
   MiB/s).
6. **No reference CLI** was available for snappy, ppmd8, zpaq, glza, fsst,
   ricepp or blosc (zpaq and snappy CLIs are not installed). Their numbers are
   self-reported ratio/speed only.

## Follow-up

The PPMd7 higher-order model path (its order-6 result at L9 is worse than
order-4 at L6) is the first fix; Deflate64 and FLAC encoder speed are next.
The harness code is in
`omnizip-bench` (`--compare`, `--max-bytes`, `--synthetic-name`) and the raw
dataset behind these tables is published with the
[benchmarks page](/benchmarks).
