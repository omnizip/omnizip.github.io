---
title: "Introducing Omnizip: one compression engine for every runtime"
date: 2025-12-24
excerpt: "Omnizip gives Rust, Ruby, Python and TypeScript one shared compression engine: a pure-Rust core with zero unsafe code, shipped as one crate, one gem, one wheel and one npm package. Here is what it covers, what it guarantees, and how it measures against the reference tools."
stats:
  - value: "4"
    label: "runtimes — Rust, Ruby, Python, TypeScript"
  - value: "0"
    label: "unsafe blocks in the engine"
  - value: "33"
    label: "feature-gated modules in one Rust crate"
  - value: "100%"
    label: "deterministic encodes"
---

## The problem we kept hitting

Reading a 7z file from Ruby usually means shelling out to `7z` and parsing
text. Creating a RAR archive means hoping the binary exists in your
container image. Every serious compression option outside a native app is a
pipe to a system tool or a C binding over libarchive, zlib or xz — portable
only as far as your deployment target allows, with a compiled supply chain
you did not choose.

That is not a small annoyance. It decides what your container image has to
carry, whether your build works on a developer's laptop, and whether a
library you did not write can break your releases. Every extra format adds
another dependency and another set of security advisories — and the rarer
the format, the less maintained its tooling.

Omnizip is our answer: one compression engine, written twice in lock-step.
A pure-Ruby reference implementation that runs anywhere Ruby runs, and a
pure-Rust engine with zero `unsafe` code — distributed as one package per
runtime, with the Rust fast path precompiled inside each.

## What Omnizip is

There are two implementations of the same specification:

- the **pure-Ruby core** — readable, dependency-free code that runs on MRI,
  JRuby and TruffleRuby alike, and doubles as the portable fallback;
- the **pure-Rust engine** — that reference ported line by line, and the
  fast path everywhere a prebuilt binary exists.

Install one package for your runtime and you get both: the engine runs
first, and the language-native implementation takes over where no
prebuilt binary matches. The same operation returns the same bytes either
way.

## Two implementations, one answer

There are two implementations of the same specification, and the relationship between them is the design: the Ruby core is the reference — readable, dependency-free code that runs on MRI, JRuby and TruffleRuby alike — and the Rust engine is that reference ported line by line. The Ruby implementation is kept as the algorithmic oracle: CI runs both over a shared fixture corpus and requires byte-identical output in both directions, so a Rust codec that drifts from the reference fails the build rather than shipping as a second opinion. The C reference implementations — xz, zstd — were consulted for performance tuning only, never as the porting basis.

Install one package for your runtime and you get both: the engine runs first, and the language-native implementation takes over where no prebuilt binary matches the target. The same operation returns the same bytes either way — the choice of path is an implementation detail, not a behavioural one.

## Where the engine lives

Everything published is the one crate, `omnizip`, with 33 feature-gated modules. The default feature set is `all`; a trimmed build names only what it needs, and cross-module needs come along automatically, so a feature never asks you to remember its dependencies. A build that asks for `features = ["lzma"]` alone resolves sixteen crates — the crate, `thiserror` and the sha2 chain.

Around the crate sits tooling that never reaches crates.io. `omnizip-ffi` is the C-ABI cdylib (`libomnizip_ffi`) that the Ruby gem binds, and the in-gem native extensions are the direct C ABI path for speed. The `ozip` command line (`cargo build --release -p ozip`) covers TAR and compressed TARs, ZIP, cpio, 7z, RPM, ISO and RAR5, plus RAR4 and XAR read, with `-p` for encrypted 7z/RAR content, `--volume` for split 7z output and `--threads` for byte-identical parallel ZIP. `omnizip-bench` is the benchmark suite, and `tests/` carries the differential, determinism, property, conformance, security and fuzz-smoke harnesses.

The codec surface is uniform because the registry is: every codec implements the shared `Codec` trait and registers with `CodecRegistry`, so dispatch by `CodecId` never branches per codec. Adding a codec is a new module, a Cargo feature and one `register()` call; the code that calls it does not change.

## What it covers

- **Archive containers** — ZIP/ZIP64, 7z (solid archives, 7zAES), TAR
  (POSIX/pax), cpio, ISO 9660 (Rock Ridge + Joliet), XAR, RPM, RAR5
  (AES-256, encrypted headers, multi-volume), RAR4 read, PAR2 (verify +
  repair), OLE compound documents and MSI installs — read and write.
- **Codecs** — LZMA/LZMA2/XZ/lzip, Zstandard, Brotli (q0–11), bzip2,
  PPMd7, PPMd8, DEFLATE (zlib, gzip, raw), libdeflate, Deflate64, LZ4/LZ4HC,
  Snappy, ZPAQ, GLZA, FSST, FLAC, rice++, BLOSC2.
- **Filters** — the BCJ family for executable code (x86, ARM, ARM64, PPC,
  SPARC, IA-64), BCJ2, and delta filters.
- **Microsoft formats** — CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB and
  InstallShield cabinets, read and write — see
  [Microsoft formats in Omnizip](/blog/2026-01-15-cabriolet-availability).
- **Nested extraction** — archives inside archives, recursively, behind one
  call — see
  [Nested archive extraction](/blog/2026-02-25-excavate-adoption).
- **Integrity** — CRC-32 and CRC-64 checksums, PAR2 parity sets for
  verification and repair, and pure-Rust AES, SHA-2, HMAC, PBKDF2 and
  BLAKE2sp for the formats that encrypt.

## One engine, four bindings

Install one package; no compiler needed:

| Runtime | Install | Package |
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
// npm install omnizip
import init, { compress, decompress } from "omnizip";

await init();
const blob = compress(new TextEncoder().encode("hello"), "zstd", 3);
```

```rust
use omnizip::zstd::{compress, ZstdLevel};

let packed = compress(data, ZstdLevel::Default)?;
```

Archive creation and reading are first-class, not read-only-plus-exceptions:

```ruby
Omnizip::Formats::SevenZip::Writer.create("archive.7z") do |sz|
  sz.add_file("document.pdf")
  sz.add_directory("photos/")
end

Omnizip::Buffer.create(:zip) { |archive| archive.add("readme.txt", "Hello World") }
```

That last call builds and reads an archive entirely in memory — the same
API that serves a download handler or feeds a pipeline.

## How the bindings meet the engine

Each binding reaches the same engine through a different boundary, and each boundary is a deliberate choice. The Ruby gem ships precompiled platform gems with the `omnizip-ffi` cdylib inside, and the in-gem native extensions speak the C ABI directly for speed; where a platform has no prebuilt gem, the pure-Ruby core runs unchanged. The Python package ships abi3 wheels, so one wheel per platform serves the Python version range rather than one per interpreter release, with the engine compiled in. The TypeScript package compiles the engine to WebAssembly and loads it in-process, so a browser or an edge worker gets the same codecs without a server. The Rust crate is the engine itself: `cargo add omnizip` compiles only the modules the chosen features name.

Because every binding is a binding and not a reimplementation, the API shapes mirror each other: `Omnizip.compress_file`, `extract_archive` and `list_archive` in Ruby, `omnizip.compress`, `decompress` and `extract_archive` in Python, `compress` and `decompress` from the npm package, and the typed codec modules in Rust. An archive created through one binding reads back through any other, and the bytes are the same because the encoder underneath is the same.

## Why you can rely on it

- **Zero unsafe.** `#![forbid(unsafe_code)]` is enforced across the engine
  workspace. The C ABI shim in `omnizip-ffi` documents the `SAFETY` contract
  of every entry point.
- **Deterministic.** The same input and options produce the same output
  bytes on every run and platform — the property content-addressed storage
  depends on. Encode paths contain no hash-map iteration, no time-seeded
  randomness and no filesystem access.
- **No compiler at install.** Platform gems, wheels and wasm are published
  per target; source installs fall back to pure Ruby when no Rust toolchain
  is present.
- **Parity with the reference tools**, measured on the same corpus on the
  same machine, with the gaps named.
- **Two implementations, one truth.** Rust and Ruby are checked against each
  other in CI; a divergence blocks the release.

Ruby's Ractors work too: each worker keeps its own `Omnizip::Context` for
mutable state (registries, caches, FFI handles) while read-only tables are
shared, and the parallel helpers switch to inline work inside a Ractor.

## Determinism is a requirement, not a slogan

Every codec produces byte-identical output for the same input and parameters — across runs, machines and Rust versions. That property is what content-addressed storage depends on: LimniFS derives every block ID as `BLAKE3(plaintext)`, so two different byte streams for the same input would silently break deduplication.

So determinism is enforced rather than hoped for. Tests compress twice and assert equality; encode paths use no hash-map iteration and no time-seeded randomness; encoders work on byte slices, so the filesystem cannot get involved. Every source of cross-platform risk — floating point, hash order, seeding, sort stability, locale — is listed with its mitigation, and the archive-creation determinism checks run in CI.

## How a release is verified

Conformance is a gate, not a claim. A divergence between the Rust engine and the Ruby reference — or between the engine and the `xz`, `zstd` and `7zz` command-line oracles — fails CI. The harnesses run differential decode and encode checks over every codec, determinism checks over archive creation, property and fuzz passes over malformed input (including the extraction-security corpus), the LimniFS consumer suite against every pull request, and a per-codec performance board that gates regressions.

Two structural promises back the safety claim. `#![forbid(unsafe_code)]` is workspace-wide — a hard error, not a lint to silence — and the C ABI shim in `omnizip-ffi` keeps its own `#![deny(unsafe_code)]` and documents the `SAFETY` contract of every entry point. And there are no C libraries underneath: each module is pure Rust on stable, with no build-time code generation.

## What the engine measures

Benchmarks run on every release against the reference CLIs, on the 18-file
Calgary corpus (3,251,493 bytes, concatenated into one stream). Ratios are
exact; timings are directional, single-threaded, on a shared machine.

| Codec | Level | omnizip | Reference | Reference ratio | Delta |
|---|---:|---:|---|---:|---:|
| lzma (xz) | 9 | 0.2623 | xz -9e | 0.2616 | +0.26% |
| zstd | 19 | 0.2745 | zstd -19 | 0.2745 | +0.01% |
| bzip2 | 9 | 0.2738 | bzip2 -9 | 0.2737 | +0.03% |
| deflate | 9 | 0.3254 | gzip -9 | 0.3256 | −0.04% |
| brotli | 11 | 0.2649 | brotli -q 11 | 0.2649 | −0.02% |
| flac | — | 0.5031 | flac -5 | 0.5138 | −2.08% |

The full tables — every level, throughput, per-file results and the
commands to reproduce them — live on the
[benchmarks page](/benchmarks) and in
[Benchmarks: every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks).

## What the numbers do not say

A ratio table says how many bytes a codec produces on one corpus; it does not say how the codec behaves on the inputs a particular program has. The Calgary corpus is a standard, small, heterogeneous corpus — text, executables, images, scientific data — chosen so that two implementations can be compared on the same bytes, and it is concatenated into one stream so compression context spans file boundaries as it would in an archive. It is a comparison instrument, not a prediction of any one workload. The performance board runs the same codecs across levels so a regression on one level cannot hide behind a default, and the full per-file tables are published so the result can be reproduced.

## The formats it does not treat as a side table

Omnizip's coverage is deliberately wider than the compression formats a typical library offers. Two parts of the family deserve their own note:

- **Microsoft formats.** CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB and InstallShield cabinets — read and write, with LZSS, MSZIP, LZX and Quantum. Seven of the eight formats are complete read/write; InstallShield cabinet sets are read and extracted. The Rust engine carries the writers, a validator at three depths and a repair path; the compatibility measure is 73 parity tests against libmspack. The full write-up is [Microsoft formats in Omnizip](/blog/2026-01-15-cabriolet-availability).
- **Nested extraction.** Archives inside archives, recursively, behind one call. Some inputs are containers by definition — a ZIP inside a 7z inside a tar — and a library that makes you unwrap them by hand has not finished the job. The extraction module walks the tree, and the full write-up is [Nested archive extraction](/blog/2026-02-25-excavate-adoption).

Both are pure Rust in the engine and bound through the same runtimes as the codecs, so a Ruby or Python program does not shell out to a separate tool to read a cabinet or walk a nested archive.

## Who it is for

Teams unpacking installers and archives inside a language process:
packaging automation (the Fontist problem — a font package is rarely one
file), digital preservation and forensics (`.chm`, `.hlp`, OAB,
InstallShield cabinets), and software that has to *produce* these formats
for an older toolchain rather than merely read them.

## Status, honestly

Omnizip is young. The engine covers the formats listed above, and where a format is not complete the post says so — InstallShield cabinets are read and extracted but not written, RAR4 is read, and the Microsoft formats post names each read/write boundary. The Rust fast path ships precompiled in the platform gems, abi3 wheels and wasm package; a source install falls back to pure Ruby when no Rust toolchain is present. The crate is dual-licensed MIT OR Apache-2.0, and the Ruby ports inherit Ribose Inc.'s MIT headers, with attribution recorded in `LICENSE-NOTICE.md`.

## Get started

- Ruby: [omnizip.org/ruby/omnizip](/ruby/omnizip) ·
  [RubyGems](https://rubygems.org/gems/omnizip)
- Rust: [omnizip.org/rust](/rust) ·
  [crates.io](https://crates.io/crates/omnizip) ·
  [source](https://github.com/omnizip/omnizip-rs)
- Python: `pip install omnizip` ·
  [github.com/omnizip/omnizip-py](https://github.com/omnizip/omnizip-py)
- TypeScript: `npm install omnizip` ·
  [github.com/omnizip/omnizip-ts](https://github.com/omnizip/omnizip-ts)
- Benchmarks: [omnizip.org/benchmarks](/benchmarks)
