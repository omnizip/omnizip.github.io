---
title: "Omnizip has introduced one compression engine for every supported runtime"
date: 2025-12-24
excerpt: "Omnizip provides Rust, Ruby, Python and TypeScript with one shared compression engine that consists of a pure-Ruby reference implementation and a pure-Rust engine with no unsafe code. One crate, one Ruby gem, one Python wheel and one npm package expose archive formats, codec algorithms and nested extraction through matching APIs. The engine enforces deterministic output, compiles without C libraries and is compared with the reference command-line tools on a shared benchmark corpus."
stats:
  - value: "4"
    label: "The engine supports four runtimes: Rust, Ruby, Python and TypeScript."
  - value: "0"
    label: "The Rust engine contains no unsafe code blocks."
  - value: "33"
    label: "The Rust crate contains 40 feature-gated modules."
  - value: "100%"
    label: "Codec encodes produce identical output for the same input and parameters."
---

## Applications often depend on system compression tools that add deployment and security risk

Applications that read or write archives frequently depend on external command-line tools or C libraries such as libarchive, zlib and xz. A program that shells out to `7z` or `unrar` must ensure that the binary exists in its container image, parse textual listings, and accept the version differences of the installed tool. A program that links a C library inherits that library's build system, platform coverage and security advisories. The cost grows with each supported format because every additional format adds another dependency and another maintenance surface.

Omnizip addresses this problem with one compression engine implemented twice. A pure-Ruby implementation serves as the readable, dependency-free reference and as the portable fallback on Ruby engines, and a pure-Rust engine is the line-by-line port of that reference and the fast path wherever a precompiled binary is available. The two implementations are kept byte-identical in continuous integration, so a divergence fails the build instead of shipping as a second interpretation of the format.

## Omnizip provides a pure-Ruby reference implementation and a pure-Rust engine

The Ruby implementation is the algorithmic reference. It runs on Matz's Ruby Interpreter (MRI), JRuby and TruffleRuby and carries no native extension requirement. The Rust engine is the reference ported line by line, and the C reference implementations xz and Zstandard were consulted for performance tuning after the Ruby port was verified. The Rust engine is distributed precompiled inside the Ruby, Python and TypeScript packages, and the Ruby pure-language path remains the fallback where no precompiled artifact matches the target platform.

Installing one package for a runtime provides both implementations. The Rust path runs first when its extension is available, and the pure-language implementation takes over when no precompiled binary matches. The same operation returns the same bytes on either path.

## The engine covers archive formats, codecs, filters and nested extraction

The archive layer reads and writes ZIP and ZIP64, 7z with solid archives and 7zAES, TAR with POSIX and pax records, cpio, ISO 9660 with Rock Ridge and Joliet, XAR, RPM, RAR5 with Advanced Encryption Standard (AES) 256-bit encryption and multi-volume support, PAR2 verification and repair, Object Linking and Embedding (OLE) compound documents and Microsoft Installer (MSI) packages. RAR4 is read-only.

The codec layer implements LZMA, LZMA2, XZ, lzip, Zstandard (Zstd), Brotli at qualities 0 through 11, bzip2, PPMd7, PPMd8, DEFLATE in zlib, gzip and raw forms, libdeflate, Deflate64, LZ4, LZ4HC, Snappy, ZPAQ, GLZA, FSST, FLAC, rice++, and BLOSC2. The filter layer implements the BCJ family for x86, ARM, ARM64, PowerPC, SPARC and IA-64 executable code, BCJ2 and the delta filters. The archive format modules cover ZIP, TAR, 7z, RAR, ISO, XAR, CPIO, RPM, OLE and PAR2 beside CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB and InstallShield, and the separate nested extraction module expands archives contained inside other archives recursively. CRC-32 and CRC-64 checksums, PAR2 parity sets, and pure-Rust AES, SHA-2, HMAC, PBKDF2 and BLAKE2sp support the formats that require integrity or encryption.

## One package per runtime provides the engine across Rust, Ruby, Python and TypeScript

The software is distributed as one package per runtime. Precompiled platform gems, abi3 wheels and a WebAssembly module are published for the supported targets, so installation does not require a compiler on those targets.

| Runtime | Installation | Package |
|---|---|---|
| Rust | `cargo add omnizip` | the crate itself |
| Ruby | `gem install omnizip` | precompiled platform gems |
| Python | `pip install omnizip` | abi3 wheels |
| TypeScript | `npm install omnizip` | WebAssembly |

```ruby
require "omnizip"

Omnizip.compress_file("input.txt", "output.zip")
Omnizip.extract_archive("archive.zip", "output/")
entries = Omnizip.list_archive("archive.zip")
```

```python
import omnizip

blob = omnizip.compress(b"hello " * 1000, "zstd", level=3)
assert omnizip.decompress(blob, "zstd") == b"hello " * 1000
omnizip.extract_archive("archive.zip", "output/")
```

```js
import init, { compress } from "omnizip";

await init();
const blob = compress(new TextEncoder().encode("hello"), "zstd", 3);
```

```rust
use omnizip::zstd::{compress, ZstdLevel};

let packed = compress(data, ZstdLevel::Default)?;
```

Archive creation and reading are available through the same APIs.

```ruby
Omnizip::Formats::SevenZip::Writer.create("archive.7z") do |archive|
  archive.add_file("document.pdf")
  archive.add_directory("photos/")
end

Omnizip::Buffer.create(:zip) { |archive| archive.add("readme.txt", "Hello World") }
```

## Each binding reaches the engine through a runtime-specific boundary

The Ruby gem ships precompiled platform gems with the `omnizip-ffi` cdylib inside, and the in-gem native extensions call the C application binary interface directly for speed; where a platform has no prebuilt gem, the pure-Ruby implementation runs unchanged. The Python package ships abi3 wheels, so one wheel per platform serves the supported Python version range with the engine compiled in. The TypeScript package compiles the engine to WebAssembly and loads it in process, so a browser or an edge worker uses the same codecs without a server. The Rust crate is the engine itself, and `cargo add omnizip` compiles only the modules selected by the chosen features.

The application programming interface (API) shapes correspond across bindings because each binding calls the same engine. `Omnizip.compress_file`, `extract_archive` and `list_archive` are available in Ruby, `omnizip.compress`, `decompress` and `extract_archive` are available in Python, `compress` and `decompress` are available from the npm package, and the typed codec modules are available in Rust. An archive created through one binding reads through any other binding because the encoder underneath is the same.

## Determinism, memory safety and conformance are enforced by tests and CI

Every codec produces byte-identical output for the same input and parameters across runs, machines and Rust versions. Content-addressed storage depends on that property: LimniFS derives every block identifier as `BLAKE3(plaintext)`, so two different byte streams for the same input would break deduplication. Tests compress twice and assert equality; encode paths use no hash-map iteration and no time-seeded randomness, and encoders operate on byte slices so that the filesystem cannot affect the result. The cross-platform risk sources, including floating point, hash order, seeding, sort stability and locale, are listed with their mitigations.

The `omnizip` crate enforces `#![forbid(unsafe_code)]` as a hard error. The C application binary interface shim in `omnizip-ffi` keeps its own `#![deny(unsafe_code)]` and documents the safety contract of every entry point. Each module is pure Rust on stable without build-time code generation. Continuous integration (CI) runs differential decode and encode checks against the Ruby reference, determinism checks over archive creation, property and fuzz passes over malformed input including the extraction-security corpus, the LimniFS consumer suite against every pull request, and a per-codec performance board that gates regressions. The `xz`, `zstd` and `7zz` command-line tools are also checked against the engine as external oracles.

Ruby Ractors are supported through a per-worker `Omnizip::Context` for mutable state such as registries, caches and foreign function interface (FFI) handles, while read-only tables are shared and parallel helpers switch to inline work inside a Ractor.

## Reference measurements compare the engine with the reference command-line tools

Benchmarks run on every release against the reference command-line tools on the 18-file Calgary corpus, which contains 3,251,493 bytes concatenated into one stream. Ratios are exact, while timings are directional, single-threaded and measured on a shared machine.

| Codec | Level | omnizip ratio | Reference | Delta |
|---|---:|---:|---|---:|
| LZMA (XZ) | 9 | 0.2620 | xz -9e, 0.2616 | +0.14% |
| Zstandard | 19 | 0.2744 | zstd -19, 0.2745 | −0.04% |
| bzip2 | 9 | 0.2738 | bzip2 -9, 0.2737 | +0.03% |
| DEFLATE | 9 | 0.3254 | gzip -9, 0.3256 | −0.04% |
| Brotli | 11 | 0.2649 | brotli -q 11, 0.2649 | −0.02% |
| FLAC | — | 0.5031 | flac -5, 0.5138 | −2.08% |

The complete tables, including every level, throughput, per-file results and reproduction commands, are published on the [benchmarks page](/benchmarks) and in [the codec benchmark reference](/blog/2026-12-21-all-codec-benchmarks).

## The documentation states read and write boundaries for each format

The InstallShield cabinet sets are read and extracted but not written, RAR4 is read-only, and each format article records its read and write boundaries. The Rust fast path ships precompiled in the platform gems, abi3 wheels and WebAssembly package; a source installation falls back to the pure-Ruby implementation when no Rust toolchain is present. The crate is dual-licensed under MIT or Apache-2.0, and the Ruby ports inherit Ribose Inc.'s MIT headers with attribution recorded in `LICENSE-NOTICE.md`.

## The packages and source repositories are listed below

- Ruby documentation is available at [omnizip.org/ruby/omnizip](/ruby/omnizip), and the gem is published on [RubyGems](https://rubygems.org/gems/omnizip).
- Rust documentation is available at [omnizip.org/rust](/rust), the crate is published on [crates.io](https://crates.io/crates/omnizip), and the source is maintained at [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs).
- The Python package is installed with `pip install omnizip`, and its source is maintained at [github.com/omnizip/omnizip-py](https://github.com/omnizip/omnizip-py).
- The TypeScript package is installed with `npm install omnizip`, and its source is maintained at [github.com/omnizip/omnizip-ts](https://github.com/omnizip/omnizip-ts).
- Benchmarks are published at [omnizip.org/benchmarks](/benchmarks).
