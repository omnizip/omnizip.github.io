---
title: "Omnizip codec benchmarks against reference tools"
date: 2026-12-21
excerpt: "What the 29 Omnizip codec configurations measure against reference tools on Calgary and FLAC, with method, per-file data and limits."
stats:
  - value: "29"
    label: "The table lists 29 codec configurations measured on a 3,251,493-byte Calgary stream, using a reference tool for each codec that has one."
  - value: "0.5031 / 0.3013"
    label: "FLAC produces a ratio of 0.5031 against 0.5138 for libFLAC -5, and Deflate64 produces 0.3013 at level 9 against 0.3011 for 7-Zip Deflate64."
  - value: "4"
    label: "The 2026-12-21 run flagged four items: PPMd7, GLZA and LZMA warm start were closed in 0.21.149 through 0.21.153, and ZPAQ was defined as an Omnizip format outside third-party interoperability scope."
  - value: "2026-12-31"
    label: "The table and notes were last refreshed on 2026-12-31 after release 0.21.160."
---

## The benchmark compares every codec on one corpus against the tools it competes with

A benchmark that compares codecs written by different projects is useful only when every codec processes the same bytes and each codec that has a reference command-line tool is measured beside it. The benchmark suite measures Omnizip codecs against reference compression tools where they exist on one corpus, so every codec processes the same bytes. We measure each codec beside its reference tool where one exists. This article documents the 2026-12-21 dataset and the later row updates; the [benchmarks page](/benchmarks) presents the same data in interactive tables for you to sort and compare.

## The measurement uses the Calgary corpus and named reference tools

The corpus consists of the 18 Calgary files, which contain 3,251,493 bytes concatenated into one stream. Each case asserts a byte-identical double encode and a clean round trip. Ratios and byte counts are exact and deterministic, while timings are directional on a shared machine.

The reference tools are xz 5.8.4, zstd 1.6.0, brotli 1.2.1, Apple gzip 428, bzip2 1.0.8, lz4 1.11.1, libdeflate-gzip 1.25, 7zz 26.00 and flac 1.5.0. Reference throughput includes command-line process startup. The machine was an Apple M1 Max with 10 cores and arm64, running macOS 14.1.1 with rustc 1.98.0 in a release build on one thread. Run the following command to reproduce the run:

```sh
cargo run -p omnizip-bench --release -- --compare --corpus calgary
```

Should you expect your own timings to match? Not exactly: ratios and byte counts are exact, while timings are directional and depend on the machine.

## The concatenated Calgary results appear in the following table

| Codec | Level | omnizip ratio | Reference ratio | Delta | omnizip encode | Reference encode | omnizip decode | Reference decode | Reference |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| lzma | 6 | 0.2623 | 0.2622 | +0.03% | 1.3 | 1.6 | 19.7 | 58.7 | xz -6 |
| lzma | 9 | 0.2620 | 0.2616 | +0.14% | 2.0 | 1.2 | 47.5 | 53.9 | xz -9e |
| zstd | 3 | 0.3233 | 0.3237 | −0.13% | 88.7 | 115.9 | 144.5 | 281.2 | zstd -3 |
| zstd | 9 | 0.2971 | 0.2976 | −0.16% | 23.4 | 33.0 | 151.5 | 158.2 | zstd -9 |
| zstd | 19 | 0.2744 | 0.2745 | −0.04% | 1.4 | 2.3 | 182.6 | 293.8 | zstd -19 |
| brotli | 6 | 0.2936 | 0.2942 | −0.20% | 8.9 | 29.0 | 92.6 | 91.9 | brotli -q 6 |
| brotli | 11 | 0.2649 | 0.2649 | −0.02% | 0.35 | 0.51 | 84.3 | 160.6 | brotli -q 11 |
| deflate | 6 | 0.3279 | 0.3281 | −0.05% | 17.4 | 19.3 | 101.0 | 180.7 | gzip -6 |
| deflate | 9 | 0.3254 | 0.3256 | −0.04% | 9.4 | 11.2 | 114.3 | 248.8 | gzip -9 |
| libdeflate | 6 | 0.3253 | 0.3253 | +0.005% | 30.9 | 52.1 | 166.1 | 330.5 | libdeflate-gzip -6 |
| libdeflate | 9 | 0.3213 | 0.3213 | +0.005% | 20.9 | 23.0 | 155.5 | 129.2 | libdeflate-gzip -9 |
| deflate64 | 6 | **0.3013** | 0.3040 | −0.89% | — | 4.5 | — | 175.3 | 7zz zip Deflate64 |
| deflate64 | 9 | **0.3013** | 0.3011 | +0.05% | — | 1.0 | — | 90.6 | 7zz zip Deflate64 |
| bzip2 | 6 | 0.2778 | 0.2777 | +0.04% | 16.0 | 11.6 | 22.7 | 31.4 | bzip2 -6 |
| bzip2 | 9 | 0.2738 | 0.2737 | +0.03% | 13.9 | 14.4 | 18.4 | 25.5 | bzip2 -9 |
| lz4 | 1 | 0.5160 | 0.5160 | −0.001% | 343 | 199 | 466 | 210 | lz4 -1 |
| lz4hc | 9 | 0.3812 | 0.3811 | +0.008% | 26.9 | 24.3 | 417 | 322 | lz4 -9 |
| ppmd7 | 6 | **0.2579** | 0.2579 | −0.01% | 13.4 | 20.8 | 14.3 | 17.9 | 7zz PPMd |
| ppmd7 | 9 | **0.2452** | 0.2452 | −0.01% | 9.7 | 6.9 | 4.9 | 9.3 | 7zz PPMd |
| snappy | 1 | 0.4848 | — | — | 166 | — | 323 | — | — |
| ppmd8 | 6 | **0.2855** | — | — | — | — | — | — | — |
| ppmd8 | 9 | **0.2827** | — | — | — | — | — | — | — |
| zpaq | 1 | 0.5964 | — | — | 0.37 | — | 0.48 | — | — |
| zpaq | 3 | 0.5231 | — | — | 0.33 | — | 0.38 | — | — |
| zpaq | 5 | 0.5231 | — | — | 0.33 | — | 0.39 | — | — |
| glza | 1 | **0.4063** | — | — | 2.1 | — | 42.7 | — | — |
| fsst | 1 | 1.0301 | — | — | 0.49 | — | 258 | — | — |
| ricepp | 1 | 0.8992 | — | — | 225 | — | 209 | — | — |
| blosc | 1 | 0.8009 | — | — | 409 | — | 560 | — | — |

Ratios are compressed bytes divided by original bytes, so lower values are better; speeds are MiB/s. The GLZA row was measured on the first 32 KiB of the stream in the 2026-12-21 dataset, and the encoder now runs at approximately 1 MiB/s on full-size inputs. The ricepp row uses the first 3,251,492 bytes, an even length, because the codec is a 16-bit pixel transform. FSST is a symbol-table transform rather than a standalone compressor, and BLOSC is a BLOSC2 container. The 7zz Deflate64 ratio includes the zip container, so the Deflate64 rows at 0.3013 are effectively at parity or better.

The table records the 2026-12-21 run with rows we refreshed later in December. Deflate64, PPMd7, PPMd8 and GLZA carry their post-fix ratios. PPMd7 and GLZA throughput values are from the 2026-12-29 best-of-three re-measurement, and other throughput cells marked with a dash were not re-timed after the fixes.

## The audio measurement compares the FLAC encoder with libFLAC

The FLAC input is a deterministic 20-second 16-bit stereo 44.1 kHz synthetic pulse-code modulation (PCM) stream of 3,528,000 bytes rather than a general byte corpus. The Omnizip FLAC encoder is level-independent, and the reference rows are `flac -5` and `flac -8` on the same samples.

| Codec | Reference | omnizip ratio | Reference ratio | Delta | omnizip encode | Reference encode | omnizip decode | Reference decode |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| flac | flac -5 | **0.5031** | 0.5138 | −2.08% | 22.8 | 74.1 | 127.8 | 126.2 |
| flac | flac -8 | **0.5031** | 0.5073 | −0.83% | 22.8 | 34.9 | 127.8 | 111.1 |

Windowed linear predictive coding (LPC) analysis brought FLAC to reference ratio and the encoder changes raised throughput from 3.2 to 22.8 MiB/s; decoding at 127.8 MiB/s is faster than libFLAC -5. The details appear in the [FLAC section of the streaming and codec release article](/blog/2026-12-24-codecs-reach-parity#the-flac-encoder-has-been-measured-against-libflac).

## The per-file results cover the LZMA, Zstandard, bzip2, DEFLATE and Brotli codecs

The LZMA, Zstandard, bzip2, DEFLATE and Brotli codecs were also run over the 18 Calgary files individually, and the output sizes were summed.

| Codec (level) | omnizip bytes | Reference bytes | Delta | Encode comparison |
|---|---:|---:|---:|---|
| LZMA (9) | 886,316 | 883,896 | +0.3% | — |
| Zstandard (19) | 921,403 | 921,073 | +0.04% | — |
| bzip2 (9) | 866,582 | 866,501 | +81 B | 0.17–0.22 s against 0.17–0.19 s |
| DEFLATE (9) | 1,059,219 | 1,059,982 | −0.07% | 1.19× at level 6 and 1.24× at level 9 |
| Brotli (q6) | 974,525 | 979,682 | −0.53% | — |
| Brotli (q9) | 956,796 | 960,391 | −0.37% | — |
| Brotli (q11) | 856,899 | 856,673 | +0.03% | ~1.00× (4.35 s against 4.38 s) |

The reference versions are xz 5.8.4, zstd 1.6.0, Apple gzip 428, bzip2 1.0.8 and brotli 1.2.1.

## Reference tools exist for some codecs and not for others

The measured results support the following statements about the reference comparisons.

- LZMA level 9 is within +0.14% of `xz -9e`, and level 6 is within +0.03% of `xz -6`.
- Zstandard level 19 differs by −0.04%, level 9 by −0.16% and level 3 by −0.13%.
- Brotli quality 11 differs by −0.02% on the concatenated stream and +0.03% per file with approximately 1.00× encode time; quality 6 differs by −0.20% on the concatenated stream and −0.53% per file.
- DEFLATE levels 6 and 9 differ by −0.05% and −0.04% from gzip, and libdeflate levels 6 and 9 differ by +0.005% and +0.005% from libdeflate-gzip.
- bzip2 levels 6 and 9 differ by +0.04% and +0.03%, with encode and decode speed at reference level.
- Deflate64 produces 0.3013 at levels 6 and 9 against 7-Zip's 0.3040 and 0.3011; the [Deflate64 section of the streaming and codec release article](/blog/2026-12-24-codecs-reach-parity#deflate64-creation-matches-7-zip-2600-output-on-the-measured-corpus) provides the details.
- FLAC produces 0.5031, below both `flac -5` and `flac -8`, at 22.8 MiB/s encode and 127.8 MiB/s decode.
- PPMd7 matches 7-Zip's Ppmd7 packed sizes at 0.2579 for level 6 and 0.2452 for level 9, which is −0.01% against 7zz before container overhead, at 13.4 MiB/s encode and 14.3 MiB/s decode.
- LZ4 fast differs by −0.001% from `lz4 -1`, and LZ4HC differs by +0.008% from `lz4 -9`.

The 2026-12-21 run flagged four items. PPMd7, GLZA and LZMA warm start were addressed in releases 0.21.149 through 0.21.153, and the fourth item, ZPAQ, was defined as an Omnizip format outside third-party interoperability scope. PPMd7 became a port of the 7-Zip Ppmd7 model, byte-identical to 7zz at 808,507 bytes at order 4 and 768,940 bytes at order 6 on the Calgary corpus and approximately 14 MiB/s ([issue #897](https://github.com/omnizip/omnizip-rs/issues/897) and the [0.21.148 through 0.21.153 release article](/blog/2026-12-29-ppmd7-glza-lzma-warm-start)). GLZA batches grammar extraction and encodes 32 KiB in 7 to 30 ms at approximately 1 MiB/s ([issue #901](https://github.com/omnizip/omnizip-rs/issues/901)). LZMA2 and XZ gained preset-dictionary warm-start APIs and output-identical max-ratio speedups ([issue #902](https://github.com/omnizip/omnizip-rs/issues/902)). ZPAQ remains an Omnizip format, and the third-party `zpaq` 7.15 command-line format is outside the interoperability scope ([issue #900](https://github.com/omnizip/omnizip-rs/issues/900)).

No reference command-line tool exists for Snappy, PPMd8, ZPAQ, GLZA, FSST, ricepp or BLOSC, so those rows report only Omnizip measurements.

## Limitations of these measurements

These benchmarks compare one 3,251,493-byte Calgary stream and one 20-second synthetic FLAC set; they are not a ranking across other corpora. Timings are directional and include reference command-line startup, while ratios and byte counts are exact. No reference command-line tool exists for Snappy, PPMd8, ZPAQ, GLZA, FSST, ricepp or BLOSC, so those rows don't claim third-party interoperability. ZPAQ remains an Omnizip format, and the third-party `zpaq` 7.15 command-line format is outside the interoperability scope. If you need a decision for your own data, reproduce the run on that data.

## The benchmark data is maintained on the benchmarks page

- The interactive tables are published on the [benchmarks page](/benchmarks).
- The streaming and codec release article is [Omnizip has added streaming archive readers, resumable DEFLATE decoding and bounded-memory compression](/blog/2026-12-24-codecs-reach-parity).
- The engine is installed with `cargo add omnizip` and documented at [/rust](/rust).
- The source repository is [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs).
