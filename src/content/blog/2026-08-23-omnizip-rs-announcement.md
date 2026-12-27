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

Omnizip began as a pure-Ruby reference implementation of its codecs and formats.
The Rust engine is that reference ported line by line: every Rust module
translates a Ruby file that already worked, and the Ruby stays the algorithmic
oracle — CI runs both implementations over a shared fixture corpus and requires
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

The default feature set is `all`. A trimmed build picks exactly the modules it
needs:

```toml
[dependencies]
omnizip = { version = "0.21", default-features = false, features = ["zstd", "lzma", "zip"] }
```

Cross-module needs are pulled in automatically, so a feature never asks you to
remember its dependencies. The accelerator features — `simd-lpc`, `fft-acf`,
`simd-delta`, `simd-huffman` — are off by default and each implies its module.
The container-crypto stack is split by what actually calls it: `crypto` is the
sha2 base the xz container needs, while `crypto-sha1`, `crypto-aes` and
`crypto-md5` add SHA-1, the AES/HMAC/PBKDF2 stack and MD5, and the containers
that use them pull them in. A build that asks for `features = ["lzma"]` alone
resolves sixteen crates: the crate itself, `thiserror` and the sha2 chain.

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

Every codec also has one-liners and fully typed power-user options — no
type-erased escape hatches:

```rust
use omnizip::zstd::{compress, ZstdLevel};
use omnizip::lzma::{xz_compress, xz_compress_with_options, LzmaOptions};

let zst = compress(data, ZstdLevel::Default)?;
let xz = xz_compress(data)?;

let opts = LzmaOptions {
    dict_size: 1 << 24,             // 16 MB window
    use_optimal_parser: true,
    ..LzmaOptions::default()
};
let best = xz_compress_with_options(data, &opts)?;
```

The shape is deliberate. `compress(level)` covers the 90% case, and
`compress_with_options(...)` exposes the per-codec tunables with real types
rather than a `&dyn Any` bag. Adding a codec is one new module, one Cargo
feature and one `register()` call; the dispatch code never changes. Codec
modules depend on the `codecs` module only and never reach into each other,
and the utilities they share — the binary arithmetic coder, the FNV-1a and
DJB2 hashes — live in `codecs` and are reused rather than copied.

## The `ozip` command line

The crate also ships a command-line front end, `ozip` — one binary over every
format, built from the repository with `cargo build --release -p ozip`:

```text
ozip xz -6 file            compress (xz/zstd/gzip/bzip2/lzip/lzma)
ozip -d file.xz            decompress (codec from suffix/magic)
ozip c backup.tar.gz dir/  create archive (format by ext or -f)
ozip x archive.zip -C out/ extract (auto-detected)
ozip t archive.7z          list entry names
ozip verify ARCHIVE        structural + checksum verification
ozip parity create|verify|repair   PAR2 recovery sets
```

Archive operations — create, extract, list, verify, convert, metadata — cover
TAR and every compressed TAR, ZIP, cpio, 7z, RPM, ISO and RAR5, plus RAR4 and
XAR read, with the format taken from the extension or `-f`. Single-file codecs
(xz, zstd, gzip, bzip2, lzip, lzma-alone) take `gzip(1)`-style flags with
stdin/stdout and level ranges read from the registry. `-p` carries passwords for
7z encrypted streams and headers and for RAR4/RAR5, `--volume` splits 7z output
into parts, and `--threads` gets byte-identical parallel ZIP. On the repair
side there are PAR2 parity sets (create, verify, repair), a RAR repair audit,
structural archive verification and named compression profiles.

## Why determinism is the headline, not the footnote

Every codec produces **byte-identical output for the same input and
parameters** — across runs, machines, and Rust versions. That is the property
content-addressed storage depends on: our first consumer,
[LimniFS](https://github.com/limnifs/limnifs), derives every block ID as
`BLAKE3(plaintext)`, so two different byte streams for the same input would
silently break dedup.

Determinism is enforced, not hoped for. Tests compress twice and assert
equality, no hash-map iteration is allowed in encode paths (ordered maps
everywhere deterministic order matters), no time-seeded randomness exists to
leak in, and the benchmark harness asserts the same double-encode on every
case. The audit behind that claim is a document, not a vibe: every source of
cross-platform risk in the workspace — floating-point behaviour, hash
iteration order, seeding, sort stability, filesystem and locale dependence —
is listed with its mitigation, and encoders operate on byte slices rather than
files so the filesystem cannot get involved at all.

## Why it stays safe

- **`#![forbid(unsafe_code)]` is workspace-wide** — a hard error, not a lint
  to silence. The C ABI shim in `omnizip-ffi` keeps its own
  `#![deny(unsafe_code)]` and documents the `SAFETY` contract of every entry
  point.
- **Two implementations, one truth.** The Rust engine and the Ruby reference
  are checked against each other in CI; a divergence is a release blocker.
- **No C libraries underneath.** Each module is pure Rust on stable, with no
  build-time code generation.

## The workspace around the crate

The published crate is the library; everything else in the repository is
tooling that never reaches crates.io:

| Path | What it is |
|---|---|
| `omnizip/` | The single published library crate (all modules above) |
| `omnizip-ffi/` | C-ABI cdylib (`libomnizip_ffi`) for the Ruby gem's Fiddle layer |
| `ozip/` | CLI (not published) |
| `omnizip-bench/` | Benchmark suite (not published) |
| `tests/` | Differential, determinism, property, conformance, security, fuzz-smoke harnesses |

Conformance is a gate, not a claim. A divergence between Rust and the Ruby
reference — or between Rust and the `xz`, `zstd` and `7zz` CLI oracles — fails
the release. CI runs the differential harness over every codec in both decode
and encode directions, the determinism harness over archive creation, property
and fuzz passes over malformed input across all decoders (including the
extraction-security corpus), the LimniFS consumer's suite against every PR, and
a per-codec, per-level performance board that gates regressions.

## Benchmarks

The engine is measured against the reference CLIs on every release — LZMA,
zstd, Brotli, Deflate, libdeflate, bzip2, LZ4, PPMd, Deflate64 and FLAC. The
method is the same each time: the 18-file Calgary corpus (3,251,493 bytes)
concatenated into one stream so every codec sees the same bytes, one run per
case with a byte-identical double-encode and a clean round trip asserted, on a
single machine and thread in a release build.

| Codec | Level | omnizip | Reference | Reference ratio | Delta |
|---|---:|---:|---|---:|---:|
| lzma (xz) | 9 | 0.2623 | xz -9e | 0.2616 | +0.26% |
| zstd | 19 | 0.2745 | zstd -19 | 0.2745 | +0.01% |
| bzip2 | 9 | 0.2738 | bzip2 -9 | 0.2737 | +0.03% |
| deflate | 9 | 0.3254 | gzip -9 | 0.3256 | −0.04% |
| brotli | 11 | 0.2649 | brotli -q 11 | 0.2649 | −0.02% |
| deflate64 | 9 | 0.3013 | 7zz Deflate64 -9 | 0.3011 | +0.05% |
| flac | — | 0.5031 | flac -5 | 0.5138 | −2.08% |
| lz4hc | 9 | 0.3890 | lz4 -9 | 0.3811 | +2.05% |

Ratios are `compressed / original`, so lower is better. The full tables — every
level, both throughput columns, per-file results and the caveats that go with
the codecs that have no reference CLI — live on the
[benchmarks page](/benchmarks), with the write-up in
[Benchmarks: every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks).
The gaps that remain are tracked as work rather than accepted.

## Get it

- Product page: [/rust](/rust)
- Crate: [crates.io/crates/omnizip](https://crates.io/crates/omnizip) ·
  [docs.rs/omnizip](https://docs.rs/omnizip)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs)

Dual-licensed MIT OR Apache-2.0. MSRV 1.75.
