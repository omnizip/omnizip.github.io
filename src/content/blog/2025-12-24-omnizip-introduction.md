---
title: "Introducing Omnizip: one compression engine for every runtime"
date: 2025-12-24
excerpt: "Omnizip is a compression engine you can install with one command in any of four runtimes: a pure-Ruby reference implementation and a pure-Rust engine with zero unsafe code, shipped as one Rust crate, one Ruby gem, one Python wheel and one npm package. Here is what it covers, how the pieces fit together, and what it measures against the reference tools."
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

That is not a small annoyance. It decides how your application is deployed:
what your container image has to carry, whether your build works on a
developer's laptop, whether a library you did not write can break your
releases. And it compounds with every format you need. A tool that reads ZIP
and a tool that reads CHM are two dependencies, two sets of binaries, two sets
of security advisories — and the second one is usually maintained by nobody.

Omnizip started as an answer in pure Ruby: a complete reference
implementation of the codecs and archive formats with no native dependencies.
It then became a pure-Rust engine with zero `unsafe` code, and one package per
runtime binding to it — while the Ruby reference stays byte-identical as the
portable fallback.

## What Omnizip is

Omnizip is two implementations of the same specification, kept in lock-step.

The **pure-Ruby core** is the algorithmic reference: readable, dependency-free
code that runs on MRI, JRuby and TruffleRuby alike. The **pure-Rust engine**
is that reference ported line by line — every Rust module translates a Ruby
file that already worked. And every runtime has **one package** that carries
both: install it, and the fast path runs where a prebuilt binary exists, with
the language-native implementation as the fallback that never needs a
compiler.

The result is a single engine exposed through four public surfaces — the
`omnizip` Rust crate, the `omnizip` Ruby gem, the `omnizip` Python wheel and
the `omnizip` npm package — covering codecs, archive containers, Microsoft
format containers and recursive extraction. The same archive operation works
the same way in each, and produces the same bytes.

## Where it came from

Omnizip did not start as a spec exercise. Its nested-extraction half grew
inside [Fontist](https://github.com/fontist/fontist), where since 2021 the job
has been to take whatever a font package arrives as — a ZIP, a 7z, a TAR.GZ, an
MSI, an RPM — and unpack it recursively until the actual font files fall out.
That work produced Excavate, which five years of real packages turned into a
format detector and recursive extractor. Its Microsoft-formats half was the `cabriolet` gem: the formats Windows
itself produces and almost nothing else reads.

Both families are now modules of omnizip rather than separate packages: the
Microsoft formats as `Omnizip::Formats` on Ruby and `omnizip::microsoft` on
Rust, and nested extraction as `Omnizip::Extraction` and `omnizip::nested`. One
package per runtime, one version number, one changelog.

The first production consumer of the engine is
[LimniFS](https://github.com/limnifs/limnifs), a content-addressed filesystem
that derives every block ID as `BLAKE3(plaintext)`. That is a demanding
consumer for a compression library: if the same input ever produced two
different compressed byte streams, two identical blocks would silently stop
deduplicating. Determinism is not a feature of this engine, it is a
requirement, and it is what the next section is about.

## What it covers

**Archive containers** — ZIP/ZIP64, 7z (solid archives, 7zAES), TAR
(POSIX/pax), cpio, ISO 9660 (Rock Ridge + Joliet), XAR, RPM, RAR5 (AES-256,
encrypted headers, multi-volume), RAR4 read, PAR2 (verify + repair), OLE
compound documents and MSI installs. Reading and writing where the format
allows it, with the encrypted forms of 7z and RAR covered rather than left as
"read only the easy ones".

**Codecs** — LZMA/LZMA2/XZ/lzip, Zstandard, Brotli (q0–11), bzip2, PPMd7,
PPMd8, DEFLATE (zlib, gzip, raw, resumable snapshots), libdeflate, Deflate64,
LZ4/LZ4HC, Snappy, ZPAQ, GLZA, FSST, FLAC, rice++, BLOSC2. The set runs from
the everyday (DEFLATE, zstd, xz) to the specialist: rice++ for integer-pixel
science data, BLOSC2 for typed arrays, FSST for string columns, FLAC for
lossless audio.

**Preprocessing filters** — the BCJ family for executable code (x86, ARM,
ARM64, PPC, SPARC, IA-64), BCJ2, and delta filters, so the codecs see data
shaped the way their models like it.

**Microsoft formats** — CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB and InstallShield
cabinets, complete read/write — see
[Microsoft formats in Omnizip](/blog/2026-01-15-cabriolet-availability).

**Nested extraction** — archives inside archives, recursively, behind one
call — see
[Nested archive extraction](/blog/2026-02-25-excavate-adoption).

**Integrity** — CRC-32, CRC-64-XZ and CRC-64-ECMA checksums behind one
registry; PAR2 Reed-Solomon parity volumes for verification and repair; a
structural archive verifier; and pure-Rust AES, SHA-2, HMAC, PBKDF2 and
BLAKE2sp for the formats that encrypt.

## Reading and writing archives

The container layer is not read-only-plus-exceptions. Writing is a first-class
operation with the options the formats actually have — solid compression,
encryption, recovery records, checksum type — and creation is deterministic by
default:

```ruby
require "omnizip"

# 7z, solid archives, directories preserved
Omnizip::Formats::SevenZip::Writer.create("archive.7z") do |sz|
  sz.add_file("document.pdf")
  sz.add_directory("photos/")
end

Omnizip::Formats::SevenZip::Reader.open("archive.7z") do |sz|
  sz.extract_all("output/")
  sz.entries.each { |e| puts e.name }
end

# ZIP, and XZ with the checksum type you want
Omnizip::Formats::Zip::Writer.create("backup.zip") { |zip| zip.add_file("readme.md") }
compressed = Omnizip::Formats::Xz.compress(data, check_type: :crc64)

# RAR5 with every option the format offers
writer = Omnizip::Formats::Rar::Rar5::Writer.new(
  "archive.rar",
  compression: :lzma, level: 5, solid: true, password: "secret", recovery: true
)
writer.add_directory("project/")
writer.write

# Archives entirely in memory
buffer = Omnizip::Buffer.create(:zip) { |archive| archive.add("readme.txt", "Hello World") }
```

That last one matters more than it looks: an archive you can build and read
without touching the filesystem is an archive you can serve from a request
handler or feed to a pipeline. The same layer carries verification, repair and
conversion — `Omnizip::Converter` moves archives between formats, the chunked
reader and writer handle inputs far larger than RAM, and content-class
profiles pick the codec automatically when you would rather not.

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

Underneath, the APIs follow the same rule everywhere: a one-liner for the
common case, and a typed options object for the rest. Rust gets
`compress(level)` and `compress_with_options(...)`; Ruby gets
`Omnizip.compress_file` and the `Omnizip::Algorithms::*` classes; Python and
TypeScript get the same shape on their own calling conventions. Nothing is
hidden behind a type-erased bag of options, and nothing is reachable only
through a stringly-typed configuration key.

The runtime packages are not thin FFI wrappers over a C library. The engine is
pure Rust, compiled into each package for each target: precompiled platform
gems for Ruby, `cp310-abi3` wheels for Python, a single WebAssembly module for
npm. Where no prebuilt artifact matches — JRuby, TruffleRuby, an unusual
architecture, a source install without a Rust toolchain — the package installs
anyway and runs the same API on the pure-language implementation. The
distribution is documented in
[One omnizip package for every runtime](/blog/2026-12-20-one-omnizip).

## The `ozip` command line

There is also a command-line front end, `ozip`, built from the Rust crate and
covering the same ground as the libraries:

```sh
ozip xz -6 file               # compress
ozip -d file.xz               # decompress
ozip x archive.zip -C out/    # extract (format auto-detected)
ozip t archive.7z             # list entries
ozip verify ARCHIVE           # structural + checksum verification
```

It handles single-file codecs (xz, zstd, gzip, bzip2, lzip, lzma-alone) with
`gzip(1)`-style flags and stdin/stdout, and archives with auto-detected
formats: TAR and every compressed TAR, ZIP, cpio, 7z, RPM, ISO, RAR5, plus
RAR4 and XAR read. Passwords work for 7z encrypted streams and headers and for
RAR4/RAR5; `--volume` splits 7z output; `--threads` produces byte-identical
parallel ZIP. There are PAR2 parity sets to create, verify and repair, a RAR
repair audit, structural verification and named compression profiles.

And determinism is the default there too: the same tree and the same options
produce a byte-identical archive, with timestamps normalised and ordering
fixed.

## How the engine is built

The architecture is a pipeline rather than a rewrite:

1. **The Ruby reference.** Omnizip ships pure-Ruby LZMA, ZSTD, Brotli and
   friends — readable object-oriented code, algorithmically correct, covered
   by thousands of specs. It is the authoritative source for every port.
2. **A line-by-line Rust port.** Every Rust module translates its Ruby file
   directly, keeping method names and structure. Range-coder arithmetic gets
   explicit `u32`/`u64` carry handling; nothing is re-derived from scratch.
3. **A differential CI gate.** CI clones the Ruby repo at a pinned ref, runs
   both implementations over a shared fixture corpus, and asserts byte-identical
   output. Divergence blocks the release.

Around that pipeline sit the guarantees that make the engine usable as
infrastructure:

- **Zero unsafe.** `#![forbid(unsafe_code)]` is enforced across the engine
  workspace — a hard error, not a lint to silence. The sole exception is the C
  ABI shim in `omnizip-ffi`, which keeps its own `#![deny(unsafe_code)]` and
  documents the `SAFETY` contract of every entry point.
- **Deterministic.** Same input and options give the same output bytes on
  every run and platform — the property content-addressed storage depends on.
  The audit behind that claim lists every source of cross-platform risk —
  floating point, hash iteration order, seeding, sort stability, filesystem
  and locale — with its mitigation; encode paths contain no hash-map
  iteration, no time-seeded randomness and no filesystem access at all.
- **No C libraries underneath.** Each module is pure Rust on stable, with no
  build-time code generation.
- **No compiler at install.** Platform gems, wheels and wasm are published per
  target; source installs fall back to the pure-Ruby reference when no Rust
  toolchain is present.
- **One implementation of each algorithm.** Rust is the fast path; Ruby is
  the portable, readable reference, verified against it byte-for-byte. The
  pure-Ruby PPMd7 model emits exactly the engine's bytes at every order from 1
  to 16, so a tier switch never changes a hash.

## What the engine measures

Benchmarks are run on every release, against the reference CLIs, with a
method that is stated rather than assumed. The corpus is the 18-file Calgary
corpus — 3,251,493 bytes, concatenated into one stream so every codec sees the
same bytes. Each case asserts a byte-identical double-encode and a clean round
trip. Ratios and byte counts are exact and deterministic; timings are
directional, measured single-threaded in a release build on a shared machine.

The reference tools are xz 5.8.4, zstd 1.6.0, brotli 1.2.1, Apple gzip 428,
bzip2 1.0.8, lz4 1.11.1, libdeflate-gzip 1.25, 7zz 26.00 and flac 1.5.0, with
their own process startup included in the throughput numbers.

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

The pattern is parity: on the concatenated Calgary stream, the ratio gaps are
tenths of a percent in both directions. FLAC is below both `flac -5` and
`flac -8` with windowed LPC analysis, and Deflate64 now matches 7-Zip's
output size. Where a gap remains it is tracked as work rather than presented
as a result — PPMd7 ratio and decode speed against 7-Zip, a standard ZPAQ wire
format, GLZA encoder throughput and a warm-start LZMA match finder for dedup
groups are the four open items, and the benchmarks page names them.

The full tables — every level, both throughput columns, the per-file Calgary
results, the caveats for codecs with no reference CLI, and the commands to
reproduce them — live on the [benchmarks page](/benchmarks), written up in
[Benchmarks: every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks).

## Parallelism and Ractors

Ruby 3's Ractors give a Ruby program real parallelism — and a library that
keeps mutable state in globals is exactly what breaks under them. Omnizip's
answer is to split state by lifetime. Global read-only data — constants,
frozen lookup tables and class definitions — is shared by every Ractor. Every
piece of mutable state — registries, lazy caches, configuration, native probe
results, FFI handles — lives on the current Ractor's `Omnizip::Context`, and
contexts are never shared.

Every tier works inside a Ractor. The Rust engine binds per Ractor through the
`ffi` gem, the native extensions mark themselves Ractor-safe, and the pure-Ruby
codecs — PPMd7 included, byte-identical to the engine — are always available.
On Ruby 3.3 and earlier a worker Ractor cannot load code, so
`Omnizip.preload_for_ractor!` resolves everything on the main Ractor first.
Parallel compression and extraction use the same machinery, and the parallel
pools switch to inline work inside a Ractor.

## Who it is for

Three kinds of teams keep arriving at the same place. Packaging automation —
Fontist's problem — where the input is an installer and the output is the file
inside the file inside the installer. Digital preservation and forensics,
where the specimen is a `.chm`, a `.hlp`, an OAB or an InstallShield cabinet,
and the tools that once read it stopped being shipped. And software that has to
*produce* these formats for an older toolchain rather than merely read them: a
valid CHM, a multi-part cabinet, a `.TX_` file a DOS-era installer expects.

All three share the same constraints: the work has to run inside a language
process, not in a subprocess; it has to be available on whatever platform the
job runs on; and it has to be deterministic enough that a result can be
compared, deduplicated or cached. Those are the constraints Omnizip was built
around.

## What we hold ourselves to

- **Zero unsafe.** A hard compile error across the engine workspace.
- **Deterministic.** Same input and options, same output bytes — across runs,
  machines and Rust versions.
- **No compiler at install.** Precompiled for every published target; the
  pure-language fallback covers everything else.
- **Parity with the reference tools**, measured on the same corpus on the same
  machine, with the gaps named.
- **Two implementations, one truth.** Rust and Ruby are checked against each
  other in CI; a divergence is a release blocker.

## Get started

- Ruby: [omnizip.org/ruby/omnizip](/ruby/omnizip) ·
  [RubyGems](https://rubygems.org/gems/omnizip)
- Rust: [omnizip.org/rust](/rust) ·
  [crates.io](https://crates.io/crates/omnizip)
- Python: `pip install omnizip` · [github.com/omnizip/omnizip-py](https://github.com/omnizip/omnizip-py)
- TypeScript: `npm install omnizip` · [github.com/omnizip/omnizip-ts](https://github.com/omnizip/omnizip-ts)
- Benchmarks: [omnizip.org/benchmarks](/benchmarks)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) ·
  [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip)
