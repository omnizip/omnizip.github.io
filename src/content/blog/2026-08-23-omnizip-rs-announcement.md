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

The crate also ships a command-line front end, `ozip`:

```text
ozip xz -6 file            compress (xz/zstd/gzip/bzip2/lzip/lzma)
ozip -d file.xz            decompress (codec from suffix/magic)
ozip c backup.tar.gz dir/  create archive (format by ext or -f)
ozip x archive.zip -C out/ extract (auto-detected)
ozip t archive.7z          list entry names
ozip verify ARCHIVE        structural + checksum verification
ozip parity create|verify|repair   PAR2 recovery sets
```

## Why determinism is the headline, not the footnote

Every codec produces **byte-identical output for the same input and
parameters** — across runs, machines, and Rust versions. That is the property
content-addressed storage depends on: our first consumer,
[LimniFS](https://github.com/limnifs/limnifs), derives every block ID as
`BLAKE3(plaintext)`, so two different byte streams for the same input would
silently break dedup.

Determinism is enforced, not hoped for: tests compress twice and assert
equality, no hash-map iteration is allowed in encode paths, no time-seeded
randomness exists to leak in, and the benchmark harness asserts the same
double-encode on every case.

## Why it stays safe

- **`#![forbid(unsafe_code)]` is workspace-wide** — a hard error, not a lint
  to silence. The C ABI shim in `omnizip-ffi` keeps its own
  `#![deny(unsafe_code)]` and documents the `SAFETY` contract of every entry
  point.
- **Two implementations, one truth.** The Rust engine and the Ruby reference
  are checked against each other in CI; a divergence is a release blocker.
- **No C libraries underneath.** Each module is pure Rust on stable, with no
  build-time code generation.

## Benchmarks

The engine is measured against the reference CLIs on every release — LZMA,
zstd, Brotli, Deflate, libdeflate, bzip2, LZ4, PPMd, Deflate64 and FLAC —
with the full tables on the
[benchmarks page](/benchmarks) and the write-up in
[Benchmarks: every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks).

## Get it

- Product page: [/rust](/rust)
- Crate: [crates.io/crates/omnizip](https://crates.io/crates/omnizip) ·
  [docs.rs/omnizip](https://docs.rs/omnizip)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs)

Dual-licensed MIT OR Apache-2.0. MSRV 1.75.
