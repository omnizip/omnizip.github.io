---
title: "The omnizip crate: pure-Rust compression, zero unsafe code"
date: 2026-08-23
excerpt: "The engine behind Omnizip is one pure-Rust crate: 33 feature-gated modules covering codecs, archive containers, Microsoft formats and nested extraction, with #![forbid(unsafe_code)], deterministic output and a Ruby reference kept byte-identical in CI."
stats:
  - value: "33"
    label: "feature-gated modules in one crate"
  - value: "0"
    label: "unsafe blocks, workspace-wide"
  - value: "100%"
    label: "deterministic encodes"
  - value: "1"
    label: "crate on crates.io — omnizip"
---

## One crate, every module

The Rust engine of Omnizip is that crate: a line-by-line port of the
pure-Ruby reference implementation, with the Ruby kept as the algorithmic
oracle — CI runs both over a shared fixture corpus and requires
byte-identical output.

`cargo add omnizip` installs the whole engine. It is one crate with 33
feature-gated modules:

- **Codecs** — `lzma` (LZMA/LZMA2/XZ/lzip), `zstd`, `brotli` (q0–11),
  `deflate`, `deflate64`, `libdeflate`, `bzip2`, `lz4`, `snappy`, `ppmd`
  (PPMd7 + PPMd8), `zpaq`, `glza`, `fsst`, `ricepp`, `flac`, `blosc`
- **Archive containers** — `zip` (ZIP64), `tar`, `sevenzip`, `rar`,
  `iso`, `xar`, `cpio`, `rpm`, `par2`, `ole`, `archive_core`
- **Formats and extraction** — `microsoft` (CAB, CHM, HLP, LIT, KWAJ, SZDD,
  OAB, InstallShield) and `nested` (recursive nested-archive extraction)
- **Infrastructure** — `codecs` (the shared `Codec` trait and registry),
  `filters` (BCJ + delta), `checksum`, `crypto`

The default feature set is `all`. A trimmed build picks only what it needs:

```toml
[dependencies]
omnizip = { version = "0.21", default-features = false, features = ["zstd", "lzma", "zip"] }
```

Cross-module needs come along automatically, so a feature never asks you to
remember its dependencies. A build that asks for `features = ["lzma"]` alone
resolves sixteen crates: the crate, `thiserror` and the sha2 chain.

## Using it

```rust
use omnizip::codecs::{CodecId, CodecRegistry, CompressionLevel};
use omnizip::lzma::LzmaCodec;
use omnizip::zstd::ZstdCodec;

let mut registry = CodecRegistry::new();
registry.register(Box::new(ZstdCodec::new()));
registry.register(Box::new(LzmaCodec::new()));

// Dispatch by id — dispatch code never changes when you add more codecs
let compressed = registry.compress(CodecId::ZSTD, data, CompressionLevel::new(9))?;
let original = registry.decompress(CodecId::ZSTD, &compressed, data.len() as u32)?;
```

Every codec also has one-liners and fully typed options — no type-erased
escape hatches:

```rust
use omnizip::zstd::{compress, ZstdLevel};
use omnizip::lzma::{xz_compress_with_options, LzmaOptions};

let zst = compress(data, ZstdLevel::Default)?;

let opts = LzmaOptions {
    dict_size: 1 << 24,             // 16 MB window
    use_optimal_parser: true,
    ..LzmaOptions::default()
};
let best = xz_compress_with_options(data, &opts)?;
```

`compress(level)` covers the common case; `compress_with_options(...)`
exposes per-codec tunables with real types. Codec modules depend only on
the shared `codecs` module — adding one is a new module, a Cargo feature
and one `register()` call, and dispatch code never changes.

## The `ozip` command line

The repository also ships a command-line front end, `ozip`
(`cargo build --release -p ozip`):

```text
ozip xz -6 file            compress (xz/zstd/gzip/bzip2/lzip/lzma)
ozip -d file.xz            decompress (codec from suffix/magic)
ozip c backup.tar.gz dir/  create archive (format by ext or -f)
ozip x archive.zip -C out/ extract (auto-detected)
ozip t archive.7z          list entry names
ozip verify ARCHIVE        structural + checksum verification
ozip parity create|verify|repair   PAR2 recovery sets
```

It covers TAR and every compressed TAR, ZIP, cpio, 7z, RPM, ISO and RAR5,
plus RAR4 and XAR read. `-p` carries passwords for 7z and RAR4/RAR5
encrypted content, `--volume` splits 7z output into parts, and `--threads`
produces byte-identical parallel ZIP.

## Why determinism is the headline, not the footnote

Every codec produces **byte-identical output for the same input and
parameters** — across runs, machines and Rust versions. That is the property
content-addressed storage depends on: our first consumer,
[LimniFS](https://github.com/limnifs/limnifs), derives every block ID as
`BLAKE3(plaintext)`, so two different byte streams for the same input would
silently break dedup.

Determinism is enforced, not hoped for. Tests compress twice and assert
equality; encode paths use no hash-map iteration and no time-seeded
randomness; encoders work on byte slices, so the filesystem cannot get
involved. Every source of cross-platform risk — floating point, hash
order, seeding, sort stability, locale — is listed with its mitigation.

## Why it stays safe

- **`#![forbid(unsafe_code)]` is workspace-wide** — a hard error, not a lint
  to silence. The C ABI shim in `omnizip-ffi` keeps its own
  `#![deny(unsafe_code)]` and documents the `SAFETY` contract of every entry
  point.
- **Two implementations, one truth.** The Rust engine and the Ruby reference
  are checked against each other in CI; a divergence blocks the release.
- **No C libraries underneath.** Each module is pure Rust on stable, with no
  build-time code generation.

## The repository around the crate

The published crate is the library; everything else is tooling that never
reaches crates.io:

| Path | What it is |
|---|---|
| `omnizip/` | The single published library crate (all modules above) |
| `omnizip-ffi/` | C-ABI cdylib (`libomnizip_ffi`) bound by the Ruby gem through the `ffi` gem |
| `ozip/` | CLI (not published) |
| `omnizip-bench/` | Benchmark suite (not published) |
| `tests/` | Differential, determinism, property, conformance, security, fuzz-smoke harnesses |

Conformance is a gate, not a claim: a divergence between Rust and the Ruby
reference — or between Rust and the `xz`, `zstd` and `7zz` CLI oracles —
fails CI. The harness runs differential decode/encode checks over every
codec, determinism checks over archive creation, fuzz passes over malformed
input, the LimniFS consumer suite against every PR, and a per-codec
performance board that gates regressions.

## How a release is verified

The conformance harness runs on every change, not at release time. It covers differential decode and encode checks over every codec against the Ruby reference, determinism checks over archive creation, property and fuzz passes over malformed input — including the extraction-security corpus — the LimniFS consumer suite against every pull request, and a per-codec performance board that gates regressions. The reference oracles are not only internal: the `xz`, `zstd` and `7zz` command-line tools are checked against the engine as well, so a codec that agrees with the Ruby reference but not with the reference tool is caught by the same gate.

## Benchmarks

Measured against the reference CLIs on every release, on the 18-file
Calgary corpus (3,251,493 bytes) concatenated into one stream, on one
machine and thread in a release build. Ratios are `compressed / original`:

| Codec | Level | omnizip | Reference | Reference ratio | Delta |
|---|---:|---:|---|---:|---:|
| lzma (xz) | 9 | 0.2623 | xz -9e | 0.2616 | +0.26% |
| zstd | 19 | 0.2745 | zstd -19 | 0.2745 | +0.01% |
| bzip2 | 9 | 0.2738 | bzip2 -9 | 0.2737 | +0.03% |
| deflate | 9 | 0.3254 | gzip -9 | 0.3256 | −0.04% |
| brotli | 11 | 0.2649 | brotli -q 11 | 0.2649 | −0.02% |
| flac | — | 0.5031 | flac -5 | 0.5138 | −2.08% |

The full tables — every level, throughput, per-file results and caveats —
are on the [benchmarks page](/benchmarks), with the write-up in
[Benchmarks: every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks).

## Get it

- Product page: [/rust](/rust)
- Crate: [crates.io/crates/omnizip](https://crates.io/crates/omnizip) ·
  [docs.rs/omnizip](https://docs.rs/omnizip)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs)
- Changelog: [omnizip/CHANGELOG.md](https://github.com/omnizip/omnizip-rs/blob/main/omnizip/CHANGELOG.md)

Dual-licensed MIT OR Apache-2.0. MSRV 1.85 (the RustCrypto 0.11 floor,
introduced in the 0.21.148 release).
