---
title: "Introducing Omnizip: one compression engine for every runtime"
date: 2025-12-24
excerpt: "Omnizip began as a pure-Ruby compression library and grew into a pure-Rust engine that Rust, Ruby, Python and TypeScript all bind to. Here is what it covers, how the tiers fit together, and how to install it."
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

Want to read a 7z file from Ruby? Shell out to `7z` and parse text. Create a
RAR archive? Hope the binary exists on the container image. Every serious
compression option outside a native app is a pipe to a system tool or a C
binding over libarchive, zlib or xz — portable only as far as your deployment
target, and a compiled supply chain in places you would rather not have one.

Omnizip started as an answer in pure Ruby: a complete reference
implementation of the codecs and archive formats with no native dependencies.
It then became a pure-Rust engine with zero `unsafe` code, and one package per
runtime binding to it — while the Ruby reference stays byte-identical as the
portable fallback.

## What it covers

**Archive containers** — ZIP/ZIP64, 7z (solid archives, 7zAES), TAR
(POSIX/pax), cpio, ISO 9660 (Rock Ridge + Joliet), XAR, RPM, RAR5 (AES-256,
encrypted headers, multi-volume), RAR4 read, PAR2 (verify + repair), OLE
compound documents and MSI installs.

**Codecs** — LZMA/LZMA2/XZ/lzip, Zstandard, Brotli (q0–11), bzip2, PPMd7,
PPMd8, DEFLATE (zlib, gzip, raw, resumable snapshots), libdeflate, Deflate64,
LZ4/LZ4HC, Snappy, ZPAQ, GLZA, FSST, FLAC, rice++, BLOSC2.

**Microsoft formats** — CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB and InstallShield
cabinets, complete read/write — see
[Microsoft formats in Omnizip](/blog/2026-01-15-cabriolet-availability).

**Nested extraction** — archives inside archives, recursively, behind one
call — see
[Nested archive extraction](/blog/2026-02-25-excavate-adoption).

## One engine, four bindings

The Rust crate `omnizip` is the engine. Every runtime wraps the same engine
and ships precompiled artifacts, so installing needs no compiler:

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

There is also a command-line front end, `ozip`:

```sh
ozip xz -6 file               # compress
ozip -d file.xz               # decompress
ozip x archive.zip -C out/    # extract (format auto-detected)
ozip t archive.7z             # list entries
ozip verify ARCHIVE           # structural + checksum verification
```

## What we hold ourselves to

- **Zero unsafe.** `#![forbid(unsafe_code)]` is enforced across the engine
  workspace.
- **Deterministic.** Same input and options give the same output bytes on
  every run and platform — the property content-addressed storage depends on.
- **No compiler at install.** Platform gems, wheels and wasm are published per
  target; source installs fall back to the pure-Ruby reference when no Rust
  toolchain is present.
- **One implementation of each algorithm.** Rust is the fast path; Ruby is
  the portable, readable reference, verified against it byte-for-byte.

## Get started

- Ruby: [omnizip.org/ruby/omnizip](/ruby/omnizip) ·
  [RubyGems](https://rubygems.org/gems/omnizip)
- Rust: [omnizip.org/rust](/rust) ·
  [crates.io](https://crates.io/crates/omnizip)
- Benchmarks: [omnizip.org/benchmarks](/benchmarks)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) ·
  [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip)
