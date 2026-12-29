---
title: "7-Zip PPMd7 parity, a faster GLZA grammar, and warm-start LZMA: the 0.21.148–0.21.153 line"
date: 2026-12-29
excerpt: "Five engine releases close the four open codec gaps: PPMd7 now matches 7zz byte for byte at ~14 MiB/s, GLZA encodes 32 KiB in milliseconds, and LZMA/xz gain warm-start preset dictionaries plus an output-identical max-ratio speedup — alongside the RustCrypto 0.11 stack and a PPMd7 container fix for every binding. Ruby 0.4.50–0.4.53, PyPI and npm 0.21.153 ship the same engine."
stats:
  - value: "0.21.153"
    label: "Rust crate — the latest in the 0.21.148–0.21.153 line"
  - value: "808,507 / 768,940 B"
    label: "Calgary PPMd7 packed size at o=4 / o=6 — equal to 7zz"
  - value: "~14 MiB/s"
    label: "PPMd7 encode and decode on 2.25 MB of text (was 0.3–0.5 MiB/s)"
  - value: "0.4.53"
    label: "Ruby gem — 12 platform gems with the 0.21.153 engine and Ruby 3.2–4.1 native bundles on every platform; PyPI and npm at 0.21.153"
---

Five engine releases — 0.21.148 through 0.21.153 — closed all four gaps the
December benchmark dataset had flagged: PPMd7 against 7-Zip, GLZA encoder
throughput, a warm-start LZMA match finder for dedup groups, and the
third-party ZPAQ question. The same line moved the crypto stack to
RustCrypto 0.11 and fixed a PPMd7 container-header mix-up that affected
every binding.

## What's new

- **PPMd7 now matches 7-Zip's Ppmd7** — byte-identical packed sizes on
  Calgary and ~14 MiB/s encode and decode ([#897](https://github.com/omnizip/omnizip-rs/issues/897)).
- **GLZA encodes at ~1 MiB/s** — 32 KiB corpora in 7–30 ms instead of 5–20 s, with better ratios ([#901](https://github.com/omnizip/omnizip-rs/issues/901)).
- **Warm-start preset dictionaries for LZMA2/xz** — plus an
  output-identical max-ratio speedup ([#902](https://github.com/omnizip/omnizip-rs/issues/902)).
- **RustCrypto 0.11 and `thiserror` 2** — one crypto stack for consumers;
  MSRV follows at 1.85 ([#928](https://github.com/omnizip/omnizip-rs/issues/928)).
- **ZPAQ clarified** — `omnizip::zpaq` is omnizip's own format; interop
  with the third-party `zpaq` 7.15 CLI is out of scope
  ([#900](https://github.com/omnizip/omnizip-rs/issues/900)).
- **PPMd7 container fix** for the ffi layer and the py/ts bindings
  ([#939](https://github.com/omnizip/omnizip-rs/pull/939)).
- **Windows Ruby 4.1 native gems (0.4.53)** — magnus 0.9.5 fixes the
  64-bit `rb_len_t` build, so the Windows platform gems now carry the
  Ruby 4.1 native bundle like Linux and macOS.

## PPMd7 is now 7-Zip's Ppmd7 (#897, 0.21.150)

The PPMd7 codec is now a port of 7-Zip's public-domain Ppmd7 (the PPMdH
model, 7z variant). For the same order and memory size the encoder is
byte-identical to the C reference and to `7zz`'s packed sizes on the
14-file Calgary corpus (3,141,622 bytes):

| | before (custom PPM) | 7-Zip Ppmd7 |
|---|---|---|
| Calgary o=4 | +8.3% vs 7zz | **808,507 B** (= 7zz) |
| Calgary o=6 | +11.6% vs 7zz | **768,940 B** (= 7zz) |
| decode throughput | 0.3–0.5 MiB/s | **~14 MiB/s** |
| encode throughput | 0.3–1.5 MiB/s | **~14 MiB/s** |

`SevenZipReader` decodes `PPMd` folders and `SevenZipWriter` gains
`SevenZipMethod::Ppmd`, so 7z archives using PPMd work in both directions.
The container is a 14-byte header — `PPMD\0`, order, arena size,
uncompressed size — around the raw 7z Ppmd7 stream.

## GLZA encodes at ~1 MiB/s (#901, 0.21.149)

The grammar builder no longer rebuilds a comparison-sorted suffix array on
every extracted rule. It builds a suffix array and LCP array once per
batch of up to 256 rules, resolves overlaps with a covered-position map,
and rebuilds the sequence in one pass. The wire format is unchanged.

| corpus (32 KiB) | legacy ratio | new ratio | legacy grammar | new grammar |
|---|---|---|---|---|
| text | 0.1822 | **0.1681** | 4.47 s | **7 ms** |
| DNA | 0.2991 | **0.2970** | 19.19 s | **17 ms** |
| all-zero | 0.0398 | **0.0024** | 36 ms | 7 ms |

A 1 MiB text corpus encodes at ~1.8 MiB/s (previously ~0.0044 MiB/s).

## Warm-start LZMA2/xz and a faster max-ratio path (#902, 0.21.151)

For dedup groups and similar-chunk workloads, LZMA2 and XZ now compress
against a preset dictionary (liblzma's `preset_dict` semantics):

```rust
use omnizip::lzma::encoder::lzma2::encode_lzma2_stream_with_prefix;
use omnizip::lzma::LzmaOptions;

let stream = encode_lzma2_stream_with_prefix(&new_chunk, &opts, &previous_chunk)?;
```

- **Match-finder API** — `HashChainMatchFinder::new_seeded` and
  `Bt4MatchFinder::new_seeded` build a finder primed from a prefix.
- **Level API** — `LzmaCodec::compress_with_prefix` /
  `decompress_with_prefix`; `xz_compress_with_options_and_prefix` /
  `xz_decompress_with_prefix`; `encode_lzma2_stream_with_prefix` /
  `decode_lzma2_stream_with_prefix`; `has_static_dictionary` is now true.
- **Interop** — verified against liblzma 5.8.4's raw LZMA2
  encoder/decoder with `preset_dict` in both directions. Only the last
  `dict_size` prefix bytes are used; the first chunk is a reset-level-2
  chunk (new properties, dictionary carried). `.xz` has no field for a
  preset dictionary, so warmed streams decode with the same prefix; cold
  streams stay `xz -d`-compatible.
- **Max-ratio throughput** — output byte-identical (digests checked): the
  BT4 finder sizes its cyclic window to the buffer, and the walk hot loops
  hoist their locals. On a 6.36 MiB source corpus, level 9 went from
  3.76 s to 3.11 s and the LimniFS max-ratio options from 3.85 s to 2.94 s;
  the 4-byte fixed cost dropped from 64 ms to 8 ms.

The remaining bound is documented in `docs/lzma-warm-start.md`: the BT4
tree walk is memory-latency bound (~7.13 steps/byte, within ~10% of C xz in
instructions), unsafe prefetch is not allowed, and changing the parse would
change the bytes.

## RustCrypto 0.11 (#928, 0.21.148)

`sha2` 0.11, `sha1` 0.11, `md-5` 0.11, `hmac` 0.13, `pbkdf2` 0.13,
`digest` 0.11, `aes` 0.9, `ctr` 0.10 (`cipher` 0.5) and `thiserror` 2 put
consumers such as LimniFS on one RustCrypto stack instead of two. The
declared MSRV follows the 0.11 floor: `rust-version = "1.85"`.

## A PPMd7 container fix for the bindings (#939, 0.21.153)

The 7-Zip-compatible PPMd7 header puts the arena size at bytes 6..10 and
the uncompressed size at 10..14. The unknown-length decode path — used by
the Ruby tier and the py/ts bindings — still read the old offset, so PPMd7
decodes through the ffi failed with a size mismatch. Fixed in `omnizip-ffi`,
`omnizip-py` and `omnizip-ts`, with regression tests (and ppmd7/ppmd8 joined
the ts smoke codec loop).

## How to get it

| Runtime | Version | Install |
|---|---|---|
| Rust crate | **0.21.153** | `cargo add omnizip` — [crates.io](https://crates.io/crates/omnizip) |
| Ruby gem | **0.4.53** | `gem install omnizip` — 12 platform gems, Ruby 3.2–4.1 native bundles on every platform, shipped-audit green |
| Python | **0.21.153** | `pip install omnizip` — 15 wheels incl. macOS universal2 |
| TypeScript | **0.21.153** | `npm install omnizip` |

- Issues: [#897](https://github.com/omnizip/omnizip-rs/issues/897) ·
  [#900](https://github.com/omnizip/omnizip-rs/issues/900) ·
  [#901](https://github.com/omnizip/omnizip-rs/issues/901) ·
  [#902](https://github.com/omnizip/omnizip-rs/issues/902) ·
  [#928](https://github.com/omnizip/omnizip-rs/issues/928)
- Release PRs: [#931](https://github.com/omnizip/omnizip-rs/pull/931) ·
  [#932](https://github.com/omnizip/omnizip-rs/pull/932) ·
  [#933](https://github.com/omnizip/omnizip-rs/pull/933) ·
  [#934](https://github.com/omnizip/omnizip-rs/pull/934) ·
  [#939](https://github.com/omnizip/omnizip-rs/pull/939)
- GitHub release: [omnizip-ffi-v0.21.153](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.153)
- Changelog: [omnizip/CHANGELOG.md](https://github.com/omnizip/omnizip-rs/blob/main/omnizip/CHANGELOG.md)
- Benchmarks: [omnizip.org/benchmarks](/benchmarks)
