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

## Who it is for

Teams unpacking installers and archives inside a language process:
packaging automation (the Fontist problem — a font package is rarely one
file), digital preservation and forensics (`.chm`, `.hlp`, OAB,
InstallShield cabinets), and software that has to *produce* these formats
for an older toolchain rather than merely read them.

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
