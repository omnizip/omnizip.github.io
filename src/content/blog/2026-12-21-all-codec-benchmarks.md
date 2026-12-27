---
title: "Benchmarks: every codec against the reference tools"
date: 2026-12-21
excerpt: "All 29 measured codec configurations on one Calgary stream, beside every reference CLI that exists for them. LZMA, zstd, Brotli, Deflate, libdeflate, bzip2, LZ4 and LZ4HC land within 0.01–2% of their reference sizes; Deflate64 and FLAC reach parity after the December fixes; PPMd7, ZPAQ and GLZA remain tracked gaps."
stats:
  - value: "29"
    label: "codec configurations vs reference CLIs on one Calgary stream (3,251,493 bytes)"
  - value: "0.01–0.26%"
    label: "ratio delta for lzma L9, zstd L19, brotli q11, bzip2 L9 vs their CLIs"
  - value: "0.5031 / 0.3013"
    label: "FLAC and Deflate64 Calgary ratios — libFLAC -5: 0.5138, 7-Zip Deflate64 L9: 0.3011"
  - value: "4"
    label: "tracked gaps: PPMd7 (#897), ZPAQ (#900), GLZA (#901), LZMA warm start (#902)"
---

## Method

- **Corpus**: the 18 Calgary files (3,251,493 bytes) concatenated into one
  stream, so every codec sees the same bytes. One run per case; each case
  asserts a byte-identical double-encode and a clean round trip. Ratios and
  byte counts are exact and deterministic; timings are directional on a shared
  machine.
- **Reference tools**: xz 5.8.4, zstd 1.6.0, brotli 1.2.1, Apple gzip 428,
  bzip2 1.0.8, lz4 1.11.1, libdeflate-gzip 1.25, 7zz 26.00, flac 1.5.0.
  Reference throughput includes CLI process startup.
- **Machine**: Apple M1 Max (10 cores, arm64), macOS 14.1.1, rustc 1.98.0,
  release build, single thread.
- **Reproduce**: `cargo run -p omnizip-bench --release -- --compare --corpus calgary`.
  Raw data, speeds, tool versions and per-codec commands live on the
  [benchmarks page](/benchmarks).

> The table below is the 2026-12-21 run with the rows fixed later in December
> refreshed: Deflate64, PPMd7, PPMd8 and GLZA carry their post-fix ratios and
> throughput cells marked `—` were not re-timed. The per-file table and the
> speedups behind it follow.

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
| deflate64 | 6 | **0.3013** | 0.3040 | −0.89% | — | 4.5 | — | 175.3 | 7zz zip Deflate64 |
| deflate64 | 9 | **0.3013** | 0.3011 | +0.05% | — | 1.0 | — | 90.6 | 7zz zip Deflate64 |
| bzip2 | 6 | 0.2778 | 0.2777 | +0.04% | 16.0 | 11.6 | 22.7 | 31.4 | bzip2 -6 |
| bzip2 | 9 | 0.2738 | 0.2737 | +0.03% | 13.9 | 14.4 | 18.4 | 25.5 | bzip2 -9 |
| lz4 | 1 | 0.5179 | 0.5160 | +0.37% | 343 | 199 | 466 | 210 | lz4 -1 |
| lz4hc | 9 | 0.3890 | 0.3811 | +2.05% | 10.4 | 28.5 | 417 | 322 | lz4 -9 |
| ppmd7 | 6 | **0.2794** | 0.2579 | +8.3% | — | 4.6 | — | 4.1 | 7zz PPMd |
| ppmd7 | 9 | **0.2736** | 0.2452 | +11.6% | — | 5.2 | — | 4.4 | 7zz PPMd |
| snappy | 1 | 0.4848 | — | — | 166 | — | 323 | — | — |
| ppmd8 | 6 | **0.2855** | — | — | — | — | — | — | — |
| ppmd8 | 9 | **0.2827** | — | — | — | — | — | — | — |
| zpaq | 1 | 0.5964 | — | — | 0.37 | — | 0.48 | — | — |
| zpaq | 3 | 0.5231 | — | — | 0.33 | — | 0.38 | — | — |
| zpaq | 5 | 0.5231 | — | — | 0.33 | — | 0.39 | — | — |
| glza | 1 | 0.4295 | — | — | **0.0044** | — | 40.1 | — | — |
| fsst | 1 | 1.0301 | — | — | 0.49 | — | 258 | — | — |
| ricepp | 1 | 0.8992 | — | — | 225 | — | 209 | — | — |
| blosc | 1 | 0.8009 | — | — | 409 | — | 560 | — | — |

Ratios are `compressed / original`, so lower is better; speeds are MiB/s. glza
was measured on the first 32 KiB of the stream (the encoder is still too slow
for the full corpus — see gaps), ricepp on the first 3,251,492 bytes (an even
length — the codec is a 16-bit pixel transform), fsst is a symbol-table
transform rather than a standalone compressor, and blosc is a BLOSC2 container.
The 7zz Deflate64 ratio includes the zip container, so the Deflate64 rows at
0.3013 are effectively at parity or better.

## Audio: FLAC vs libFLAC

FLAC's input is a deterministic 20-second 16-bit stereo 44.1 kHz synthetic PCM
stream (3,528,000 bytes), not a general byte corpus. The omnizip FLAC encoder
is level-independent; the reference rows are `flac -5` and `flac -8` on the
same samples.

| Codec | Reference | omnizip ratio | ref ratio | Δ ratio | omni enc | ref enc | omni dec | ref dec |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| flac | flac -5 | **0.5031** | 0.5138 | −2.08% | 22.8 | 74.1 | 127.8 | 126.2 |
| flac | flac -8 | **0.5031** | 0.5073 | −0.83% | 22.8 | 34.9 | 127.8 | 111.1 |

Windowed LPC analysis brought FLAC to parity and the encoder changes took it
from 3.2 to 22.8 MiB/s; decoding at 127.8 MiB/s is now faster than libFLAC -5.
Details in [FLAC reaches libFLAC
parity](/blog/2026-12-24-codecs-reach-parity#flac-reaches-libflac-parity).

## Per-file Calgary: the everyday codecs

Separately from the concatenated stream, the five everyday codecs were run
over the 18 Calgary files individually and the output sizes summed (bytes,
lower is better):

| Codec (level) | omnizip bytes | Reference bytes | Delta | Encode vs reference |
|---|---:|---:|---:|---:|
| LZMA (9) | 886,316 | 883,896 | +0.3% | — |
| ZSTD (19) | 921,403 | 921,073 | +0.04% | — |
| bzip2 (9) | 866,582 | 866,501 | +81 B | 0.17–0.22 s vs 0.17–0.19 s |
| Deflate (9) | 1,059,219 | 1,059,982 | −0.07% | 1.19× (L6: 1.24×) |
| Brotli (q6) | 974,525 | 979,682 | −0.53% | — |
| Brotli (q9) | 956,796 | 960,391 | −0.37% | — |
| Brotli (q11) | 856,899 | 856,673 | +0.03% | ~1.00× (4.35 s vs 4.38 s) |

Reference versions: xz 5.8.4, zstd 1.6.0, Apple gzip 428, bzip2 1.0.8,
brotli 1.2.1. zstd L6/L9 and Deflate outputs are byte-identical to the
previous run; the zstd L6/L9 encoders now run at 1.32× / 1.46–1.50× the
reference time.

## The speedups behind the ratios

- **bzip2 BWT — 2.8× faster.** A single-pass cyclic-shift counting sort over
  `u32` buffers replaced the comparison sort: Calgary L9 2.03 s → 0.73 s,
  output unchanged (866,582 bytes). bzip2 decodes ~7× faster (per-file L9
  0.672 s → 0.096 s; concatenated 0.79 s → 0.13 s vs `bzip2 -d`'s ~0.11 s),
  and blocks encode in parallel with byte-identical output.
- **Deflate L9 — 2.4× faster.** One LZ77 parse feeds both the dynamic- and
  fixed-Huffman emitters, and match lengths compare eight bytes at a time:
  Calgary L9 7.40 s → 3.03 s (L6 2.50 s → 1.70 s), output byte-identical.
- **zstd L5–12** uses a row-based match finder and slice-based sequence
  execution: a 6.8 MiB columnar payload decodes at 355 → 452 MB/s at L9 and
  364 → 529 MB/s at L19.
- **Brotli** quality tiers are back on the reference shape (q2–9 greedy,
  q10–11 HQ contest) with exact distance pricing; single-stream q6 lands at
  954,741 (ref 956,617), q9 948,165 (ref 943,326), q11 861,180 (ref 861,349).

## What is at parity

- **LZMA** L9 is within +0.26% of `xz -9e`, L6 within +0.03% of `xz -6`.
- **zstd** L19 is +0.01%; L9 +0.58% and L3 +0.71%.
- **Brotli** q11 is −0.02% on the concatenated stream and +0.03% per-file
  with ~1.00× encode time; q6 is −0.20% / −0.53%.
- **Deflate** L6/L9 are −0.05% / −0.04% of gzip; libdeflate is +0.80% / +1.30%
  of `libdeflate-gzip`.
- **bzip2** L6/L9 are +0.04% / +0.03%, at reference encode and decode speed.
- **Deflate64** is 0.3013 at L6 and L9 against 7-Zip's 0.3040 / 0.3011 — see
  [Deflate64 reaches 7-Zip parity](/blog/2026-12-24-codecs-reach-parity#deflate64-reaches-7-zip-parity).
- **FLAC** is below both `flac -5` and `flac -8` with 22.8 / 127.8 MiB/s.
- **LZ4** fast is +0.37% of `lz4 -1` and 1.7× faster to encode; LZ4HC is
  +2.05% of `lz4 -9`.

## The remaining gaps

1. **PPMd7 is +8.3% (L6) / +11.6% (L9) behind 7-Zip's PPMd** and decodes
   slower; the model needs a SEE-style escape estimator and a faster decode
   path. Tracked as #897. PPMd8 follows the same model and has no reference
   CLI.
2. **ZPAQ is a simplified custom module** (0.52 at L3/L5) — it does not
   implement the full ZPAQ standard. Tracked as #900.
3. **GLZA encodes at 0.0044 MiB/s** even after the 3× boundary-map fix; it
   decodes at 40 MiB/s but is not usable at corpus size yet. Tracked as #901.
4. **LZMA max-ratio throughput** — a warm-start seeded match finder for dedup
   groups. Tracked as #902.
5. **No reference CLI** was available for snappy, ppmd8, zpaq, glza, fsst,
   ricepp or blosc; those rows are self-reported ratio and speed only.

## Get it

- Benchmarks page: [omnizip.org/benchmarks](/benchmarks)
- Codec write-ups: [Omnizip codecs reach parity](/blog/2026-12-24-codecs-reach-parity)
  — [FLAC](/blog/2026-12-24-codecs-reach-parity#flac-reaches-libflac-parity),
  [Deflate64 and the streaming readers](/blog/2026-12-24-codecs-reach-parity#deflate64-reaches-7-zip-parity)
- Engine: `cargo add omnizip` — [/rust](/rust)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs)
