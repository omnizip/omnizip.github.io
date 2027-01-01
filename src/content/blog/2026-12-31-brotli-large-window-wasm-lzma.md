---
title: "Large-window Brotli, wasm32 support and faster Zstandard, LZ4 and libdeflate"
date: 2026-12-31
excerpt: "Omnizip 0.21.154 through 0.21.160 adds large-window Brotli, wasm32 codec paths, fast LZMA warm start and faster Zstandard, LZ4, LZ4HC and libdeflate."
stats:
  - value: "0.21.154–0.21.160"
    label: "The release line spans omnizip 0.21.154 through 0.21.160."
  - value: "+0.32%"
    label: "Brotli quality 11 at window 26 produces 24,952,312 bytes on 100 MB of enwik8, 0.32% above the 24,873,772 bytes produced by brotli 1.2.1."
  - value: "1.08×"
    label: "The fast LZMA warm-start mode uses 1.08 times the instruction count of a cold encode on an 8 MiB max-ratio input."
  - value: "0.4.61"
    label: "The Ruby gem release 0.4.61 carries the 0.21.160 engine, and PyPI and npm are at 0.21.160."
---

## Large inputs, browser targets and reference-level efficiency define the requirements

If you compress solid groups above 16 MiB with Brotli, you need window sizes that exceed the standard 24-bit limit. If you compile applications for WebAssembly (wasm32), your codec paths must not call a native wall clock. If your production systems compare encoders with the reference command-line tools, you expect competitive speed without a loss of ratio. Omnizip has added large-window Brotli encoding, removed the wall-clock dependency from wasm32 codec paths, and added an opt-in fast LZMA warm-start mode across releases 0.21.154 through 0.21.160. The same release line accelerates Zstandard (Zstd), LZ4, LZ4HC, libdeflate and LZMA. We record the measured results against the reference implementations below.

## Large-window Brotli encoding supports window sizes from WBITS 25 to 30

`BrotliOptions { quality: Some(11), window_size: Some(26), .. }` now selects the RFC 7932 large-window encoding format with WBITS values from 25 through 30. You select a large window explicitly with the codec API:

```rust
use omnizip::brotli::{BrotliCodec, BrotliOptions};
use omnizip::codecs::Codec;

// WBITS 26 selects the RFC 7932 large-window format.
let options = BrotliOptions {
    quality: Some(11),
    window_size: Some(26),
    ..BrotliOptions::default()
};
let packed = BrotliCodec::new()
    .compress_with_options(&input, options)
    .unwrap();
```

The stream uses the 14-bit header with the large-window flag, the full `(1 << window_size) - 16` backward-distance window and the large-window distance alphabet. The decoder accepts both the standard WBITS 24 streams and the large-window streams. The standard WBITS 24 format remains the default, and its output doesn't change.

The encoder seeds a history-only hash chain from the previous chunks and walks an improving-length ladder for distant matches, which prevents current-chunk occurrences from consuming shared chain slots. Large-window quality 10 and 11 use 16 MiB metablocks, the largest legal 24-bit match length, which maximizes the chunk-local H10 window and halves the number of resets. The decoder parses the 14-bit large-window header, rejects reserved flag bits and WBITS values outside the range 10 through 30, and uses the large distance alphabet with up to 1,128 symbols in both decode paths.

The measured ratios at quality 11 are as follows.

| Input | omnizip | brotli 1.2.1 | Delta |
|---|---:|---:|---:|
| 100 MB of enwik8, window 26 | 24,952,312 B | 24,873,772 B | **+0.32%** |
| 32 MiB, window 26 | 8,686,765 B | 8,679,421 B | **+0.08%** |
| 16 MiB standalone chunk | 4,432,765 B | 4,433,040 B | **−0.006%** |

Both decoders round-trip the output exactly. The synthetic 18, 34 and 65 MiB fixtures with 17, 33 and 64 MiB distance repeats round-trip through both decoders at windows 25, 26 and 30; 112 Brotli tests and 18 match-finder tests pass. The change addresses issue [#945](https://github.com/omnizip/omnizip-rs/issues/945) in release 0.21.155.

## The opt-in fast LZMA warm-start mode reduces priming work with deterministic output

On LimniFS's 64 MiB solid groups, a warm-started encode previously cost approximately 1.9 times the cold encode. Issue [#946](https://github.com/omnizip/omnizip-rs/issues/946) set a target of at most 1.3 times the cold encode; the fast mode measures 1.08 times the cold instruction count.

The existing prefix application programming interfaces (APIs), `encode_lzma2_stream_with_prefix`, `xz_compress_with_options_and_prefix` and `LzmaCodec::compress_with_prefix`, keep their output byte-identical. A single store-only `prime_prefix` pass replaces the duplicated stride-1 replay, while the legacy strided pass remains available when `skip_insert_stride > 1`. Pinned hashes in `tests/lzma_warm_start.rs` cover both stride 1 and stride 2.

The opt-in fast entry points `encode_lzma2_stream_with_prefix_fast`, `xz_compress_with_options_and_prefix_fast` and `LzmaCodec::compress_with_prefix_fast` index every eighth prefix position and skip the historical strided replay. Their output is deterministic and decodes with the same prefix through the normal prefix decoders and liblzma `preset_dict`, but it can differ from the exact API. Priming therefore costs approximately one eighth of the exact pass. Matches anchored at unsampled prefix positions are not found, while long cross-prefix matches still appear with at most seven leading literals. You opt in through the `_fast` entry points; if you need byte-identical warm-start output, keep the exact API.

| Configuration | Cold | Exact warm | Fast warm |
|---|---:|---:|---:|
| 8 MiB, LimniFS max-ratio, stride 2 | 18.90 B instructions | 28.60 B instructions (1.51×), 15.29 s | 20.44 B instructions (1.08×), 6.38 s |
| 4 MiB, max-ratio-ultra, stride 1 | 9.16 B instructions | 12.79 B instructions (1.40×), 4.60 s | 9.94 B instructions (1.08×), 2.54 s |

On the 8 MiB max-ratio pair, the cold output is 2,313,340 bytes, the exact warm output is 2,197,104 bytes and the fast warm output is 2,248,756 bytes, so the fast mode retains 55% of the cross-prefix saving. On the 4 MiB ultra pair, the cold output is 1,187,068 bytes, the exact warm output is 1,121,436 bytes and the fast warm output is 1,157,576 bytes. Instruction counts are the stable signal on the shared host, and wall time follows the same ordering.

## WebAssembly (wasm32) builds execute codec paths without a wall-clock call

In release 0.21.154, the codec paths called `Instant::now()` unconditionally, and on `wasm32-unknown-unknown` that call panics with the message `time not implemented on this platform`. Why did browser builds fail? A browser build couldn't use the Brotli codec through the unified engine because of that panic. Codec timing now goes through a `Clock` abstraction that uses `Instant` on native targets and a zero `Duration` on wasm32. The trapped `Instant::now()` calls have been removed from Brotli encode and decode, decoder selection and progress reporting. The `omnizip/tests/wasm_smoke.rs` test round-trips Brotli quality 5 and quality 11 and exercises `ProgressTracker` under Node through the `wasm-bindgen-test-runner`; the rlib and the LLVM intermediate representation contain no `Instant` or `time not implemented` references. The WebAssembly Build workflow compiles the wasm32 target and runs the Node smoke test. The change addresses issue [#944](https://github.com/omnizip/omnizip-rs/issues/944) in release 0.21.155.

## Zstandard compression is faster and matches reference ratios

Release 0.21.156 and release 0.21.157 accelerate Zstandard (Zstd) encode and decode with byte-identical output while improving the ratio to reference level. The decoder is approximately 2.7 times faster and the encoder is 1.2 to 1.3 times faster than before, with byte-identical output ([#955](https://github.com/omnizip/omnizip-rs/pull/955)). The encoder adopts the reference pre-parse block splitter and the reference strategy-to-split-level table ([#957](https://github.com/omnizip/omnizip-rs/pull/957), [#961](https://github.com/omnizip/omnizip-rs/pull/961)). The splitter chooses the next block size from a byte-histogram or 2-byte-gram fingerprint before parsing, and the block size limit is the specification's 128 KiB.

| Codec | Level | omnizip | Reference | Delta |
|---|---:|---:|---:|---:|
| Zstandard | 3 | 1,051,140 B | 1,052,490 B | **−0.13%** |
| Zstandard | 9 | 966,097 B | 967,667 B | **−0.16%** |
| Zstandard | 19 | 892,070 B | 892,465 B | **−0.04%** |

The reference tool is `zstd` 1.6.0 at the matching level. All rows round-trip and every encoder remains deterministic, so you keep byte-identical output at the faster speed.

## The LZ4, LZ4HC and libdeflate encoders have been measured against reference tools

We ported the reference algorithms for LZ4, LZ4HC and libdeflate in release 0.21.154 and reduced their ratio differences on the Calgary corpus.

| Codec | Level | Before | After | Reference tool |
|---|---|---:|---:|---|
| LZ4 | 1 | +0.37% | **−0.001%** | lz4 1.11.1 |
| LZ4HC | 9 | +2.05% (10.4 MiB/s encode) | **+0.008%** (26.9 MiB/s encode) | lz4 1.11.1, 24.3 MiB/s encode |
| libdeflate | 6 | +0.80% (17.3 MiB/s encode) | **+0.005%** | libdeflate-gzip 1.25 |
| libdeflate | 9 | +1.30% (9.1 MiB/s encode) | **+0.005%** | libdeflate-gzip 1.25 |

If you use LZ4HC at level 9, encode throughput rises from 10.4 MiB/s to 26.9 MiB/s while the ratio difference falls from +2.05% to +0.008%. The LZ4 port adds the version 1.11 post-match resume test from `lz4.c`, which tests the position after the previous occurrence of `ip-1` with an 8-byte comparison before probing the hash table. The LZ4HC port follows `LZ4HC_compress_hashChain` with 4-byte hash chains, lazy overlap search, backward match extension and the per-level search-depth table of 4 through 256 attempts. The libdeflate port adds the `hc_matchfinder`, lazy and lazy2 parsers with the minimum-match-length heuristic, and the observation-based adaptive block splitter from the earlier release. Release 0.21.157 further reduces the libdeflate difference by recalculating the minimum match length from the running literal distribution at each block boundary ([#960](https://github.com/omnizip/omnizip-rs/pull/960)).

Release 0.21.157 also raises the LZMA level 9 nice length to 273, matching `xz -9e` ([#958](https://github.com/omnizip/omnizip-rs/pull/958)). The level 9 Calgary output changes from 852,840 bytes to 851,764 bytes, compared with 850,592 bytes from xz 5.8.4, which is a delta of +0.14%.

## The release line also fixes a Brotli large-window block-switch defect

Release 0.21.158 corrects a defect in the block-type switch metadata of quality-11 large-window Brotli streams ([#963](https://github.com/omnizip/omnizip-rs/pull/963), fixing issue [#959](https://github.com/omnizip/omnizip-rs/issues/959)). The encoder stored the switch codes in a `Vec<u8>`, although an explicit code is `type + 2` and can reach 257 with 256 block types. On a 33,622,491-byte input at quality 11 and window 26, the second 16 MiB chunk used 255 command block types, and the explicit code 256 for type 254 wrapped to 0 when stored in the byte vector. The decoder interpreted the wrapped code as the second-last type and desynchronised near the end of the chunk. The switch code vectors now use `u16`, and a unit test covers codes 256 and 257. The fixed encoder produces a 6,836,149-byte stream that the Omnizip decoder and reference brotli 1.2.1 decode to the original bytes; the previous 6,836,148-byte stream was rejected by both decoders. If you encode large inputs at quality 11 with window 26, upgrade to 0.21.158 or later.

Release 0.21.156 also corrects a Brotli quality 10 and 11 continuation defect, where a continuation chunk could reuse a stale short distance-code hint from the previous chunk and produce incorrect decoded bytes. The hint is now validated against the repcode buffer or resolved fresh ([#954](https://github.com/omnizip/omnizip-rs/pull/954)). Release 0.21.154 includes a follow-up fix for a streaming DEFLATE regression introduced by the adaptive block planner, so the streaming encoder again produces blocks consistent with the one-shot encoder ([#948](https://github.com/omnizip/omnizip-rs/pull/948)).

## Release 0.21.159 flattens the archive format modules and keeps extraction separate

Release 0.21.159 removes the vendor-named format grouping. CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB and InstallShield are now top-level `omnizip::cab`, `omnizip::chm`, `omnizip::hlp`, `omnizip::lit`, `omnizip::kwaj`, `omnizip::szdd`, `omnizip::oab` and `omnizip::installshield` modules, each with its own Cargo feature beside `zip`, `tar`, `sevenzip`, `rar`, `iso`, `xar`, `cpio`, `rpm` and `ole`. Shared format detection, validation, streaming and error types live in `omnizip::format_support`, and format detection uses the unified `FormatKind` returned by `detect_format`. With 0.21.159 you can import every format as a normal top-level module. The Python package exposes the format classes at the top level of `omnizip`, the TypeScript package uses the same flat classes and `detect_format`, and the Ruby gem names its native extension `formats_native`, its executable `omnizip-formats` and its environment variables `OMNIZIP_FORMATS_PURE_RUBY` and `OMNIZIP_FORMATS_NATIVE`. Recursive archive extraction remains the separate `extraction` feature in Rust, `omnizip.extraction` in Python, the `extraction` object in TypeScript and `Omnizip::Extraction` in Ruby.

## Release 0.21.160 uses the extraction namespace everywhere

Release 0.21.160 renames the recursive extraction feature from `nested` to `extraction` in every runtime. The Rust crate exposes `omnizip::extraction` with the `extraction` Cargo feature, the Python package exposes `omnizip.extraction`, and the TypeScript package exposes the `extraction` object with `extract` and `extractRecursive`. The Ruby gem renames its native extension to `extraction_native`, its executable to `omnizip-extraction`, and its environment variables to `OMNIZIP_EXTRACTION_PURE_RUBY` and `OMNIZIP_EXTRACTION_NATIVE`, matching the `Omnizip::Extraction` namespace and the `/extraction` documentation page. If you use recursive extraction, the namespace is now `extraction` in every runtime. The feature remains separate from the format layer.

## Limitations and compatibility

Large-window Brotli streams are not standard WBITS 24 streams; you need a decoder that accepts the RFC 7932 large-window extension, and Omnizip's decoder accepts both formats. The standard WBITS 24 format remains the default and its output is unchanged. The fast LZMA warm-start mode can produce different bytes from the exact prefix API. It does not find matches anchored at unsampled prefix positions; use the exact APIs when a byte-identical warm-start result matters. On wasm32, the `Clock` abstraction returns a zero `Duration`, so codec timing is not available there; the codec paths themselves operate without a wall-clock call. Release 0.21.159 removes the vendor-named format grouping, and recursive extraction remains a separate `extraction` feature rather than part of the format layer. The ratios and throughput figures above come from the listed Calgary, enwik8 and fixture inputs on the listed reference versions; they are measurements on those inputs, not a guarantee for other data.

## The releases are available through the following channels

The Rust crate is available at version 0.21.160 on [crates.io](https://crates.io/crates/omnizip), and the release assets are published on [omnizip-ffi-v0.21.160](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.160). The Ruby gem is available at version 0.4.61, and the Python and npm packages are available at version 0.21.160.

- The Rust crate is installed with `cargo add omnizip@0.21.160`.
- The Python package is installed with `pip install omnizip==0.21.160`.
- The JavaScript package is installed with `npm install omnizip@0.21.160`.
- The Ruby gem is installed with `gem install omnizip -v 0.4.61`.
- The benchmark data is published on the [benchmarks page](/benchmarks) and in [the codec benchmark reference](/blog/2026-12-21-all-codec-benchmarks).
- The source changes are recorded in pull requests [#942](https://github.com/omnizip/omnizip-rs/pull/942), [#947](https://github.com/omnizip/omnizip-rs/pull/947), [#949](https://github.com/omnizip/omnizip-rs/pull/949), [#950](https://github.com/omnizip/omnizip-rs/pull/950), [#954](https://github.com/omnizip/omnizip-rs/pull/954), [#955](https://github.com/omnizip/omnizip-rs/pull/955), [#957](https://github.com/omnizip/omnizip-rs/pull/957), [#958](https://github.com/omnizip/omnizip-rs/pull/958), [#960](https://github.com/omnizip/omnizip-rs/pull/960), [#961](https://github.com/omnizip/omnizip-rs/pull/961) and [#963](https://github.com/omnizip/omnizip-rs/pull/963), [#969](https://github.com/omnizip/omnizip-rs/pull/969) and [#970](https://github.com/omnizip/omnizip-rs/pull/970).
