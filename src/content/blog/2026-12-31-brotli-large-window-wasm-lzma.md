---
title: "Brotli large-window encoding, a fast LZMA warm start and clock-free wasm32: 0.21.155"
date: 2026-12-31
excerpt: "Engine 0.21.155 adds Brotli large-window encoding (WBITS 25-30) with q11 within 0.32% of reference brotli 1.2.1 on 100 MB of enwik8, keeps existing LZMA warm-start bytes identical while adding a fast opt-in mode, and makes codec timing clock-free for wasm32."
stats:
  - value: "0.21.155"
    label: "Rust crate — large-window Brotli, fast LZMA warm start, wasm32"
  - value: "+0.32%"
    label: "Brotli q11 lgwin 26 ratio delta vs brotli 1.2.1 on 100 MB enwik8"
  - value: "1.08×"
    label: "Fast LZMA warm-start instructions vs cold on 8 MiB max-ratio"
  - value: "0.4.57"
    label: "Ruby gem with the 0.21.155 engine; PyPI and npm at 0.21.155"
---

Engine 0.21.155 adds large-window Brotli output for callers compressing
across 16 MiB boundaries, makes LZMA prefix priming cheap when
byte-identical output is not required, and removes the last wall-clock
dependency from wasm32 builds.

## Brotli large-window encoding (WBITS 25-30)

`BrotliOptions { quality: Some(11), window_size: Some(26), .. }` now
selects RFC 7932 large-window encoding (WBITS 25-30). The stream uses
the 14-bit header with the large-window flag, the full
`(1 << window_size) - 16` backward-distance window and the large-window
distance alphabet; standard `brotli -d` decodes it. The decoder reads
both ordinary WBITS 24 and large-window streams.

Ratios at quality 11:

| input | ours | brotli 1.2.1 | delta |
|---|---:|---:|---:|
| 100 MB enwik8, lgwin 26 | 24,952,312 B | 24,873,772 B | **+0.32%** |
| 32 MiB, lgwin 26 | 8,686,765 B | 8,679,421 B | **+0.08%** |
| 16 MiB standalone chunk | 4,432,765 B | 4,433,040 B | −0.006% |

The 100 MB delta is inside the 0.5% parity target, and both the
reference decoder and ours round-trip the output exactly. The
standalone chunk is already at parity, so the remaining gap is
cross-chunk matching.

Under the hood the encoder seeds a history-only hash chain from the
previous chunks and walks an improving-length ladder for far matches,
so current-chunk occurrences cannot consume shared chain slots. On the
distance side, encoding now uses 64-bit bucket limits and 32 extra-bit
steps, fixing distances whose extra-bit count exceeded the old 24-bit
cap (including large-window static-dictionary distances just above a
window power of two).

## Fast LZMA warm start, exact bytes by default

The existing prefix APIs (`encode_lzma2_stream_with_prefix`,
`xz_compress_with_options_and_prefix`, `LzmaCodec::compress_with_prefix`)
keep their output byte-identical. A single store-only `prime_prefix`
pass replaces the duplicate stride-1 replay; the legacy strided pass is
retained when `skip_insert_stride > 1` (the LimniFS max-ratio option
set), with pinned hashes in `tests/lzma_warm_start.rs` covering both
stride 1 and stride 2.

The new opt-in fast entry points
(`encode_lzma2_stream_with_prefix_fast`,
`xz_compress_with_options_and_prefix_fast`,
`LzmaCodec::compress_with_prefix_fast`) index every 8th prefix position
and skip the historical strided replay. Their output is deterministic
and decodes with the same prefix through the normal prefix decoders and
liblzma `preset_dict`, but can differ from the exact API.

| config | cold | exact warm | fast warm |
|---|---:|---:|---:|
| 8 MiB, LimniFS max-ratio (stride 2) | 18.90 B instr | 28.60 B instr (1.51×), 15.29 s | 20.44 B instr (1.08×), 6.38 s |
| 4 MiB, max-ratio-ultra (stride 1) | 9.16 B instr | 12.79 B instr (1.40×), 4.60 s | 9.94 B instr (1.08×), 2.54 s |

Output sizes on the 8 MiB max-ratio pair: cold 2,313,340 B, exact warm
2,197,104 B, fast warm 2,248,756 B — fast keeps 55% of the exact
cross-prefix saving. On the 4 MiB ultra pair: cold 1,187,068 B, exact
1,121,436 B, fast 1,157,576 B. Instruction counts are the stable signal
on the shared host; wall time follows the same ordering.

## Clock-free wasm32 timing

Codec timing now goes through a small `Clock` abstraction — `Instant`
on native targets, zero `Duration` on wasm32 — removing the trapped
`Instant::now()` calls from Brotli encode/decode, decoder selection and
progress reporting. The WASM Build workflow compiles the wasm32 target
and runs a Node smoke test.

Also in this release: streaming DEFLATE now mirrors libdeflate's
adaptive block split, restoring one-shot ratio while keeping chunked
output byte-identical to the one-shot encoder.

## How to get it

1. Rust: `cargo add omnizip@0.21.155` — the new APIs are in
   `omnizip::brotli` and `omnizip::lzma`.
2. Python: `pip install omnizip==0.21.155` (15 wheels published on PyPI).
3. JavaScript: `npm install omnizip@0.21.155`.
4. Ruby: `gem install omnizip -v 0.4.57` — platform gems carry the
   `0.21.155` cdylib and native extensions.
5. Source: PRs
   [#950](https://github.com/omnizip/omnizip-rs/pull/950),
   [#949](https://github.com/omnizip/omnizip-rs/pull/949),
   [#947](https://github.com/omnizip/omnizip-rs/pull/947) and
   [#948](https://github.com/omnizip/omnizip-rs/pull/948); the engine
   release is
   [v0.21.155](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.155).
