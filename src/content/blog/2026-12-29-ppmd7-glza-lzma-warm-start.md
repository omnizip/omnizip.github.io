---
title: "PPMd7 parity, faster GLZA and warm-start LZMA and XZ"
date: 2026-12-29
excerpt: "Omnizip 0.21.148 through 0.21.153 matches 7-Zip PPMd7 packed sizes, speeds up GLZA grammar compression and adds preset-dictionary LZMA2 and XZ compression."
stats:
  - value: "0.21.153"
    label: "The latest Rust crate release in this line is omnizip 0.21.153."
  - value: "808,507 / 768,940 B"
    label: "PPMd7 produces 808,507 bytes at order 4 and 768,940 bytes at order 6 on the Calgary corpus, equal to 7zz."
  - value: "~14 MiB/s"
    label: "PPMd7 encodes and decodes at approximately 14 MiB/s on 2.25 MB of text."
  - value: "0.4.53"
    label: "The Ruby gem release 0.4.53 carries the 0.21.153 engine, and PyPI and npm are at 0.21.153."
---

## Archives, grammars and deduplicated data require codecs that interoperate with existing tools

If you read 7-Zip archives that use PPMd7, compress grammar-structured data with GLZA, or store similar chunks through LZMA2 and XZ, you need codec output that interoperates with the established implementations and with the other tools that read those outputs. Omnizip has added 7-Zip PPMd7 support, faster GLZA compression and preset-dictionary LZMA/XZ compression in releases 0.21.148 through 0.21.153. PPMd7 follows the 7-Zip model and container, GLZA reduces batch overhead in the grammar builder, and the LZMA2 and XZ application programming interfaces (APIs) accept a preset dictionary for warm-start compression. The same line updates the dependency stack and corrects the PPMd7 container header used by the FFI layer and the Python and TypeScript bindings. Do you need PPMd7 archives written by 7-Zip to open in Omnizip, or Omnizip archives to open in 7-Zip? Both directions are covered below.

## PPMd7 matches the 7-Zip Ppmd7 format and packed sizes

The PPMd7 codec is now a port of 7-Zip's public-domain Ppmd7 implementation, which uses the PPMdH model in the 7z variant. For the same order and memory size, the encoder is byte-identical to the C reference and produces the same packed sizes as `7zz` on the 14-file Calgary corpus of 3,141,622 bytes.

| Metric | Before, custom PPM | 7-Zip Ppmd7 |
|---|---:|---:|
| Calgary order 4 | +8.3% against 7zz | **808,507 B**, equal to 7zz |
| Calgary order 6 | +11.6% against 7zz | **768,940 B**, equal to 7zz |
| Decode throughput | 0.3–0.5 MiB/s | **~14 MiB/s** |
| Encode throughput | 0.3–1.5 MiB/s | **~14 MiB/s** |

`SevenZipReader` decodes `PPMd` folders, and `SevenZipWriter` gains `SevenZipMethod::Ppmd`, so 7z archives that use PPMd work in both directions. The container consists of a 14-byte header, containing `PPMD\0`, the order, the arena size and the uncompressed size, around the raw 7z Ppmd7 stream. The change addresses issue [#897](https://github.com/omnizip/omnizip-rs/issues/897) in release 0.21.150. When you use 7-Zip with the same order and memory size, the packed sizes match.

## GLZA encodes at approximately 1.8 MiB/s on a 1 MiB text corpus

The GLZA grammar builder no longer rebuilds a comparison-sorted suffix array for every extracted rule. It builds a suffix array and a longest-common-prefix (LCP) array once per batch of up to 256 rules, resolves overlaps with a covered-position map, and rebuilds the sequence in one pass. The wire format is unchanged.

| Corpus, 32 KiB | Legacy ratio | New ratio | Legacy grammar | New grammar |
|---|---:|---:|---:|---:|
| Text | 0.1822 | **0.1681** | 4.47 s | **7 ms** |
| DNA | 0.2991 | **0.2970** | 19.19 s | **17 ms** |
| All zero | 0.0398 | **0.0024** | 36 ms | 7 ms |

A 1 MiB text corpus encodes at approximately 1.8 MiB/s, compared with approximately 0.0044 MiB/s before the change. The change addresses issue [#901](https://github.com/omnizip/omnizip-rs/issues/901) in release 0.21.149. If you compress grammar-structured text, the speedup comes with the same wire format, so existing streams decode unchanged.

## LZMA2 and XZ support preset dictionaries for warm-start compression

For deduplicated groups and workloads that compress similar chunks, LZMA2 and XZ now compress against a preset dictionary with the semantics of liblzma's `preset_dict` option. You pass the previous chunk as the prefix:

```rust
use omnizip::lzma::encoder::lzma2::encode_lzma2_stream_with_prefix;
use omnizip::lzma::LzmaOptions;

let stream = encode_lzma2_stream_with_prefix(&new_chunk, &options, &previous_chunk)?;
```

The release provides the match-finder constructors `HashChainMatchFinder::new_seeded` and `Bt4MatchFinder::new_seeded`, which initialize a finder from a prefix. It also provides `LzmaCodec::compress_with_prefix`, `LzmaCodec::decompress_with_prefix`, `xz_compress_with_options_and_prefix`, `xz_decompress_with_prefix`, `encode_lzma2_stream_with_prefix` and `decode_lzma2_stream_with_prefix`; `has_static_dictionary` now returns true.

We verified interoperability in both directions against liblzma 5.8.4's raw LZMA2 encoder and decoder with `preset_dict`. We use only the final `dict_size` bytes of the prefix, and the first chunk is a reset-level-2 chunk with new properties and the carried dictionary. XZ doesn't have a field for a preset dictionary, so warmed streams decode with the same prefix, while cold streams remain compatible with `xz -d`.

The max-ratio path also benefits from an output-identical speed increase. The binary-tree match finder sizes its cyclic window to the buffer, and the walk hot loops hoist their local variables. On a 6.36 MiB source corpus, level 9 encoding decreased from 3.76 s to 3.11 s, and the LimniFS max-ratio options decreased from 3.85 s to 2.94 s; the 4-byte fixed cost decreased from 64 ms to 8 ms. The remaining bound is documented in `docs/lzma-warm-start.md`: the binary-tree tree walk is memory-latency bound at approximately 7.13 steps per byte, within approximately 10% of C XZ in instruction count, and a change to the parse would change the output bytes. The change addresses issue [#902](https://github.com/omnizip/omnizip-rs/issues/902) in release 0.21.151.

## The release line also updates dependencies and fixes the PPMd7 container header

Release 0.21.148 updates the cryptographic dependencies to the RustCrypto 0.11 series, including `sha2` 0.11, `sha1` 0.11, `md-5` 0.11, `hmac` 0.13, `pbkdf2` 0.13, `digest` 0.11, `aes` 0.9, `ctr` 0.10, `cipher` 0.5 and `thiserror` 2. The change brings consumers such as LimniFS onto one RustCrypto stack instead of two, and the declared minimum supported Rust version follows the 0.11 floor at `rust-version = "1.85"` ([#928](https://github.com/omnizip/omnizip-rs/issues/928)).

The 7-Zip-compatible PPMd7 header places the arena size at bytes 6 through 10 and the uncompressed size at bytes 10 through 14. The unknown-length decode path used by the Ruby tier and the Python and TypeScript bindings read the previous offset, so PPMd7 decoding through the FFI layer failed with a size mismatch. Release 0.21.153 corrects the header handling in `omnizip-ffi`, `omnizip-py` and `omnizip-ts` and adds regression tests ([#939](https://github.com/omnizip/omnizip-rs/pull/939)). The Ruby gem release 0.4.53 also adds Windows native bundles for Ruby 4.1 through magnus 0.9.5, which fixes the 64-bit `rb_len_t` build. If you decode PPMd7 through the FFI layer, the Python package or the TypeScript package, upgrade to 0.21.153 or later.

The `omnizip::zpaq` module remains Omnizip's own format, and interoperability with the third-party `zpaq` 7.15 command-line format is outside the project's scope ([#900](https://github.com/omnizip/omnizip-rs/issues/900)).

## Limitations and compatibility

Only the final `dict_size` bytes of the prefix are used, and a warmed XZ stream decodes only with the same prefix because XZ doesn't have a field for a preset dictionary; cold streams remain compatible with `xz -d`. The max-ratio tree walk is memory-latency bound at approximately 7.13 steps per byte, within approximately 10% of C XZ in instruction count, and a change to the parse would change the output bytes. The `omnizip::zpaq` module remains Omnizip's own format, and interoperability with the third-party `zpaq` 7.15 command-line format is outside the project's scope. Release 0.21.153 corrects the PPMd7 header handling in the FFI, Python and TypeScript layers; the Ruby gem needs release 0.4.53 for the 0.21.153 engine and the Windows native bundles for Ruby 4.1. The RustCrypto 0.11 update sets the minimum supported Rust version at 1.85.

## The releases are available through the following channels

| Runtime | Version | Installation |
|---|---|---|
| Rust crate | **0.21.153** | `cargo add omnizip`, published on [crates.io](https://crates.io/crates/omnizip) |
| Ruby gem | **0.4.53** | `gem install omnizip`, with 12 platform gems and Ruby 3.2 through 4.1 native bundles |
| Python | **0.21.153** | `pip install omnizip`, with 15 wheels including macOS universal2 |
| TypeScript | **0.21.153** | `npm install omnizip` |

The release assets are published on [omnizip-ffi-v0.21.153](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.153). The related issues are [#897](https://github.com/omnizip/omnizip-rs/issues/897), [#900](https://github.com/omnizip/omnizip-rs/issues/900), [#901](https://github.com/omnizip/omnizip-rs/issues/901), [#902](https://github.com/omnizip/omnizip-rs/issues/902) and [#928](https://github.com/omnizip/omnizip-rs/issues/928), and the release pull requests are [#931](https://github.com/omnizip/omnizip-rs/pull/931), [#932](https://github.com/omnizip/omnizip-rs/pull/932), [#933](https://github.com/omnizip/omnizip-rs/pull/933), [#934](https://github.com/omnizip/omnizip-rs/pull/934) and [#939](https://github.com/omnizip/omnizip-rs/pull/939). The changelog is maintained in [omnizip/CHANGELOG.md](https://github.com/omnizip/omnizip-rs/blob/main/omnizip/CHANGELOG.md), and the benchmark tables are published on the [benchmarks page](/benchmarks).
