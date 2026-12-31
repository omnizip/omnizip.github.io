---
title: "The omnizip crate provides compression codecs and archive formats in Rust without unsafe code"
date: 2026-08-23
excerpt: "The omnizip crate is a single pure-Rust library with 40 feature-gated modules that cover codecs, archive formats and recursive nested extraction. The crate enforces #![forbid(unsafe_code)] across the workspace, contains no C libraries, produces deterministic output for identical input and parameters, and keeps a pure-Ruby reference implementation byte-identical in continuous integration. The crate is published on crates.io at version 0.21.159, and its command-line companion ozip exposes the same formats and codecs."
stats:
  - value: "33"
    label: "The omnizip crate contains 40 feature-gated modules."
  - value: "0"
    label: "The workspace contains no unsafe code blocks."
  - value: "100%"
    label: "Codec encodes are deterministic for the same input and parameters."
  - value: "0.21.159"
    label: "The current omnizip crate release is 0.21.159."
---

## Rust applications need compression libraries that do not wrap external C toolchains

Rust applications that handle archives and compression frequently combine several crates, shell out to command-line tools such as `xz`, `zstd` and `7zz`, or bind C libraries. Each additional dependency adds build requirements, platform constraints and a separate release cadence. Omnizip addresses that problem by providing one crate, `omnizip`, whose modules implement codecs, archive formats and nested extraction in pure Rust. This article describes the crate surface and verification model of release 0.21.159.

## The omnizip crate contains 40 feature-gated modules

`cargo add omnizip` installs one crate with 40 feature-gated modules.

- The codecs are `lzma` for LZMA, LZMA2, XZ and lzip; `zstd` for Zstandard; `brotli`; `deflate`; `deflate64`; `libdeflate`; `bzip2`; `lz4`; `snappy`; `ppmd` for PPMd7 and PPMd8; `zpaq`; `glza`; `fsst`; `ricepp`; `flac`; and `blosc`.
- The archive containers are `zip` with ZIP64, `tar`, `sevenzip`, `rar`, `iso`, `xar`, `cpio`, `rpm`, `par2`, `ole` and `archive_core`.
- The archive format modules are `cab`, `chm`, `hlp`, `lit`, `kwaj`, `szdd`, `oab` and `installshield`, each a top-level module beside `zip`, `tar` and the other containers; `nested` provides the separate recursive extraction feature.
- The infrastructure modules are `codecs`, which provides the shared `Codec` trait and registry; `filters`, which provides branch/call/jump (BCJ) and delta filters; `checksum`; and `crypto`.

The default feature set is `all`, and a trimmed build requests only the needed modules.

```toml
[dependencies]
omnizip = { version = "0.21", default-features = false, features = ["zstd", "lzma", "zip"] }
```

Cross-module dependencies are declared automatically. A build with `default-features = false, features = ["lzma"]` resolves sixteen crates: the crate, `thiserror` and the Secure Hash Algorithm 2 (SHA-2) chain.

## The Codec trait and registry provide one dispatch interface

Every codec implements the shared `Codec` trait and registers with `CodecRegistry`, so dispatch by `CodecId` does not branch per codec. Adding a codec requires a new module, a Cargo feature and one `register()` call; calling code remains unchanged.

```rust
use omnizip::codecs::{CodecId, CodecRegistry, CompressionLevel};
use omnizip::lzma::LzmaCodec;
use omnizip::zstd::ZstdCodec;

let mut registry = CodecRegistry::new();
registry.register(Box::new(ZstdCodec::new()));
registry.register(Box::new(LzmaCodec::new()));

let compressed = registry.compress(CodecId::ZSTD, data, CompressionLevel::new(9))?;
let original = registry.decompress(CodecId::ZSTD, &compressed, data.len() as u32)?;
```

Each codec also exposes one-line functions and typed option structures.

```rust
use omnizip::zstd::{compress, ZstdLevel};
use omnizip::lzma::{xz_compress_with_options, LzmaOptions};

let zst = compress(data, ZstdLevel::Default)?;

let options = LzmaOptions {
    dict_size: 1 << 24,
    use_optimal_parser: true,
    ..LzmaOptions::default()
};
let best = xz_compress_with_options(data, &options)?;
```

## The ozip command-line tool exercises the same engine

The repository ships a command-line front end, `ozip`, which is built with `cargo build --release -p ozip`.

```text
ozip xz -6 file            compress (xz/zstd/gzip/bzip2/lzip/lzma)
ozip -d file.xz            decompress (codec from suffix/magic)
ozip c backup.tar.gz dir/  create archive (format by ext or -f)
ozip x archive.zip -C out/ extract (auto-detected)
ozip t archive.7z          list entry names
ozip verify ARCHIVE        structural + checksum verification
ozip parity create|verify|repair   PAR2 recovery sets
```

The command-line tool covers TAR and compressed TAR archives, ZIP, cpio, 7z, RPM, ISO and RAR5, and it reads RAR4 and XAR. The `-p` option supplies passwords for 7z and RAR4 or RAR5 encrypted content, `--volume` splits 7z output into multiple parts, and `--threads` produces byte-identical parallel ZIP output.

## Determinism is enforced by tests and content-addressed consumers

Every codec produces byte-identical output for the same input and parameters across runs, machines and Rust versions. Content-addressed storage depends on that property: the first consumer, [LimniFS](https://github.com/limnifs/limnifs), derives every block identifier as `BLAKE3(plaintext)`, so two different byte streams for the same input would break deduplication. Tests compress twice and assert equality, encode paths use no hash-map iteration and no time-seeded randomness, and encoders operate on byte slices so that the filesystem cannot affect the output. Every source of cross-platform variation, including floating point, hash order, seeding, sort stability and locale, is listed with its mitigation.

## Memory safety and conformance are enforced by the compiler and continuous integration

The workspace enforces `#![forbid(unsafe_code)]` as a hard error, and the C application binary interface shim in `omnizip-ffi` keeps its own `#![deny(unsafe_code)]` and documents the safety contract of every entry point. Each module is pure Rust on stable without build-time code generation.

The pure-Ruby reference implementation is kept as the algorithmic oracle. Continuous integration runs differential decode and encode checks over every codec against the Ruby reference, determinism checks over archive creation, property and fuzz passes over malformed input including the extraction-security corpus, the LimniFS consumer suite against every pull request, and a per-codec performance board that gates regressions. The `xz`, `zstd` and `7zz` command-line tools are also checked against the engine, so a codec that agrees with the Ruby reference but disagrees with the reference tool fails the same gate.

## Benchmark measurements compare the crate with reference tools

Benchmarks run on every release against the reference command-line tools on the 18-file Calgary corpus of 3,251,493 bytes concatenated into one stream, on one machine and one thread in a release build. Ratios are compressed bytes divided by original bytes, so lower values are better.

| Codec | Level | omnizip ratio | Reference | Reference ratio | Delta |
|---|---:|---:|---|---:|---:|
| LZMA (XZ) | 9 | 0.2620 | xz -9e | 0.2616 | +0.14% |
| Zstandard | 19 | 0.2744 | zstd -19 | 0.2745 | −0.04% |
| bzip2 | 9 | 0.2738 | bzip2 -9 | 0.2737 | +0.03% |
| DEFLATE | 9 | 0.3254 | gzip -9 | 0.3256 | −0.04% |
| Brotli | 11 | 0.2649 | brotli -q 11 | 0.2649 | −0.02% |
| FLAC | — | 0.5031 | flac -5 | 0.5138 | −2.08% |

The complete tables, including every level, throughput, per-file results and caveats, are published on the [benchmarks page](/benchmarks) and in [the codec benchmark reference](/blog/2026-12-21-all-codec-benchmarks).

## The repository contains the library and its verification tools

The published crate is the library, and the other workspace members are tooling that is not published to crates.io.

| Path | Role |
|---|---|
| `omnizip/` | The published library crate with all modules |
| `omnizip-ffi/` | The C application binary interface cdylib `libomnizip_ffi`, bound by the Ruby gem through the `ffi` gem |
| `ozip/` | The command-line tool |
| `omnizip-bench/` | The benchmark suite |
| `tests/` | The differential, determinism, property, conformance, security and fuzz-smoke harnesses |

## The crate is available through crates.io and the project repositories

- The product documentation is available at [omnizip.org/rust](/rust).
- The crate is published on [crates.io/crates/omnizip](https://crates.io/crates/omnizip), and the application programming interface (API) documentation is published at [docs.rs/omnizip](https://docs.rs/omnizip).
- The source repository is [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs), and the changelog is maintained in [omnizip/CHANGELOG.md](https://github.com/omnizip/omnizip-rs/blob/main/omnizip/CHANGELOG.md).
- The crate is dual-licensed under MIT or Apache-2.0 and declares Rust 1.85 as its minimum supported version.
