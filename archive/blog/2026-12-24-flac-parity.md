---
# ARCHIVED — not in the blog collection. This note was folded into
# /blog/2026-12-24-codecs-reach-parity ("FLAC reaches libFLAC parity");
# the original URL redirects there. Kept verbatim, never deleted.
title: "FLAC reaches libFLAC parity: 0.5031 ratio and 20+ MiB/s encoding"
date: 2026-12-24
excerpt: "Omnizip 0.21.143 (FLAC parity landed in 0.21.142) closes issue #899: windowed LPC analysis cuts the Calgary FLAC ratio to 0.5031 (below libFLAC -5 at 0.5138 and -8 at 0.5073), encoder/decoder throughput reaches 22.8/127.8 MiB/s, and right/side stereo streams now pass reference flac -t and decode bit-identically."
stats:
  - value: "0.5031"
    label: "Calgary FLAC ratio — libFLAC -5: 0.5138 (−2.08%), -8: 0.5073 (−0.83%)"
  - value: "22.8 MiB/s"
    label: "FLAC encode throughput on the 20 s stereo Calgary stream (was 3.2 MiB/s)"
  - value: "127.8 MiB/s"
    label: "FLAC decode throughput (was 72.6 MiB/s; libFLAC -5 126.2, -8 111.1)"
  - value: "0.21.143"
    label: "Rust crate — FLAC parity in 0.21.142, brotli fuzz fix in 0.21.143; Ruby 0.4.41 and later (ruby + 11 platform gems), PyPI and npm on the same engine"
---

## LPC analysis needed a window

The ratio gap was not in Rice coding or block selection — it was in the
Levinson-Durbin coefficients. Autocorrelation was computed over the raw
block, so the Toeplitz normal equations were ill-conditioned on tonal audio
(a sinusoid admits many near-exact predictors). Tiny boundary differences
moved the solution far from the least-squares optimum, costing ~2-4% in
residual bits.

LPC analysis now applies a deterministic smoothstep Tukey(0.5) taper before
autocorrelation. The taper uses only `+ - * /` (no libm transcendentals), so
coefficients stay byte-identical across platforms. On the 3,251,493-byte
Calgary stream the ratio dropped from 0.5223 to 0.5031 — better than
`flac -5` (0.5138) and `flac -8` (0.5073).

## Right/side streams are now spec-exact

FLAC channel assignment 9 (right/side) stores channel 0 = side (with the
extra bit) and channel 1 = right. Both encoder and decoder had the two
channels reversed, so reference `flac -t` rejected our right/side streams.
With the layout fixed, reference `flac -t` accepts the output and `flac -d`
reproduces the source PCM bit-for-bit. A `reconstruct_stereo` unit test
locks all three stereo layouts.

## Encoder and decoder throughput

- **Encoder (3.2 → 22.8 MiB/s):** LPC orders are scored from Levinson
  prediction energy plus header cost (top 3); candidates are ranked by a
  sampled residual proxy plus header bits; the top 4 are refined with full
  residuals and exact cost. `best_partition_order` computes every partition
  order from one O(15·N) partition-sum tree, residual prediction is chunked
  and unrolled, and Rice unary + remainder bits commit in one `BitWriter`
  call.
- **Decoder (72.6 → 127.8 MiB/s):** the bit reader uses a 64-bit window
  with a fast Rice-symbol path (one `leading_zeros` plus shifts), residuals
  decode in place, LPC prediction is chunked and unrolled, and stereo
  interleaving writes through slices.

| metric | before (#899 baseline) | after | libFLAC |
|---|---:|---:|---:|
| ratio vs `flac -5` | 0.5222 | **0.5031 (−2.08%)** | 0.5138 |
| ratio vs `flac -8` | 0.5222 | **0.5031 (−0.83%)** | 0.5073 |
| encode throughput | 3.2 MiB/s | **22.8 MiB/s** | 74.1 / 34.9 |
| decode throughput | 72.6 MiB/s | **127.8 MiB/s** | 126.2 / 111.1 |

## Releases and regression guards

- `omnizip` 0.21.142 on crates.io (FLAC parity); 0.21.143 adds the brotli
  truncated-stream fix; `omnizip-ffi-v0.21.143` carries the cdylib tarballs.
- Ruby gem 0.4.41 and later — ruby plus 11 precompiled platform gems on
  the 0.21.143 engine — plus PyPI and npm `omnizip` 0.21.143.
- New tests cover the ratio/determinism contract, reference `flac -t`
  stream validity (skips when the CLI is absent), a release-mode throughput
  budget (≥10 MiB/s encode, ≥100 MiB/s decode), partition-tree equivalence
  against the naive reference, and the stereo channel layouts.

The determinism recording for `flac/binary_short` was refreshed for the
intentional encoder-output change; all other recorded codec hashes are
unchanged.

## Get it

- `cargo add omnizip` — [omnizip.org/rust](/rust)
- `gem install omnizip` · `pip install omnizip` · `npm install omnizip` —
  the current releases carry the parity encoder
- Benchmark context: [every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks) ·
  [omnizip.org/benchmarks](/benchmarks)
