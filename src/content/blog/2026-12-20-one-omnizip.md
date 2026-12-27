---
title: "One omnizip package for every runtime: the engine inside it, and how to migrate"
date: 2026-12-20
excerpt: "Cabriolet and Excavate are now modules of omnizip in every runtime: one Rust crate, one Ruby gem, one Python package, one npm package — and the Rust engine ships precompiled inside each. Here is how the distribution works, what it buys you, the new namespaces, and the before/after for existing code."
category: "Announcements"
stats:
  - value: "1"
    label: "package per runtime — Rust, Ruby, Python, TypeScript"
  - value: "11 + 15"
    label: "precompiled Ruby platform gems, Python abi3 wheels — no compiler at install"
  - value: "33"
    label: "feature-gated modules in the one Rust crate"
  - value: "30×"
    label: "faster MSI extraction than the pure-Ruby path"
---

Cabriolet (Microsoft formats) and Excavate (nested extraction) are now
modules of **omnizip** in every runtime. One package per runtime, one engine,
same precompiled distribution as before — and the Rust engine now comes
**inside** that package, so a plain `gem install`, `pip install` or
`npm install` gets it with no compiler, no system libraries and no build step.

This post is the reference for the change: what ships inside each package,
how the engine and the pure-language fallback divide the work, what the
engine buys you in numbers, the new namespaces, and the before/after for
existing code.

## One package per runtime

| Runtime | Package | Microsoft formats | Nested extraction |
|---|---|---|---|
| Rust | `omnizip` crate | `omnizip::microsoft` | `omnizip::nested` |
| Ruby | `omnizip` gem | `Omnizip::Formats` | `Omnizip::Extraction` |
| Python | `omnizip` wheel | `omnizip.microsoft` | `omnizip.nested` |
| TypeScript | `omnizip` npm | `detect_microsoft`, `Cabinet`, `Chm`, `Hlp`, `Lit` | `detect_archive`, `extract`, `extract_recursive` |

### Rust: one crate, 33 feature-gated modules

`omnizip` 0.21.137 on crates.io is the whole engine. Every module is a Cargo
feature; the default set is everything, and a trimmed build picks exactly what
it needs:

```toml
[dependencies]
omnizip = { version = "0.21", default-features = false, features = ["zstd", "zip", "microsoft", "nested"] }
```

The old per-family crates stay on crates.io at 0.21.136 so existing lockfiles
keep resolving.

### Ruby: `Omnizip::Formats` and `Omnizip::Extraction`

The `omnizip` gem (0.4.34 and later) carries both:

- **Microsoft formats** — `Omnizip::Formats::CAB`, `Omnizip::Formats::CHM`,
  `Omnizip::Formats::SZDD`, `Omnizip::Formats::HLP`, `Omnizip::Formats::LIT`,
  `Omnizip::Formats::KWAJ`, `Omnizip::Formats::OAB`,
  `Omnizip::Formats::InstallShield` — backed by the in-gem magnus extension
  `Omnizip::Formats::Native` (`ext/microsoft_native`).
- **Nested extraction** — `Omnizip::Extraction::Archive`, backed by
  `Omnizip::Extraction::Native` (`ext/nested_native`).

The executables are `omnizip-microsoft` and `omnizip-nested`, and the pure-Ruby
gates are `OMNIZIP_MICROSOFT_PURE_RUBY` and `OMNIZIP_NESTED_PURE_RUBY`. All
platform gems ship precompiled.

### Python: `omnizip.microsoft` and `omnizip.nested`

```python
from omnizip import microsoft, nested

microsoft.detect(cab_bytes)                  # "cab"
files = nested.extract(zip_bytes, "hello.zip")
```

The native functions are `detect_microsoft`, `nested_detect`, `nested_extract`
and `nested_extract_recursive`. The wheel depends on the single `omnizip`
crate.

### TypeScript: one package, one entry point

`omnizip` on npm exports the whole engine from a single entry point — codecs,
archive containers, Microsoft formats (`detect_microsoft`, `Cabinet`, `Chm`,
`Hlp`, `Lit`, …) and nested extraction (`detect_archive`, `extract`,
`extract_recursive`) — compiled from the same crate to WebAssembly.

## The Rust engine comes inside the package

Every Omnizip package ships the Rust engine **precompiled inside the
package**:

- **Ruby** — `gem install omnizip` picks the platform gem for your target:
  Linux glibc and musl on x86_64 / aarch64 / arm, macOS arm64 and x86_64, and
  Windows `x64-mingw-ucrt`, `aarch64-mingw-ucrt` and `x64-mingw32`. Each gem
  carries native bundles for Ruby ABIs 3.2 through 4.1 on Linux and macOS
  and 3.2 through 4.0 on Windows (4.1 is withheld there until magnus
  handles the 64-bit `rb_len_t` ABI).
- **Python** — `pip install omnizip` gets one of fifteen `cp310-abi3` wheels:
  manylinux and musllinux (x86_64, aarch64, armv7l, i686, plus ppc64le, s390x
  and riscv64 on glibc), macOS universal2, Windows win32 / amd64 / arm64.
- **TypeScript / JavaScript** — `npm install omnizip` gets one prebuilt
  WebAssembly module.
- **Rust** — `cargo add omnizip` is the engine itself.

No compiler, no system libraries, no build step on install. And when no
prebuilt artifact matches — JRuby, TruffleRuby, an unusual target, a source
install without a Rust toolchain — the package still installs and runs on the
pure-language reference implementation. On Ruby, a source install's extconf
falls back to a no-op Makefile when there is no Rust toolchain rather than
failing the install.

## The tier rule

Engine first pass, pure-language fallback, same API, same output:

- The Rust engine runs first when its extension is loaded — on Ruby, the
  `omnizip-ffi` cdylib plus the in-gem magnus extensions
  `Omnizip::Formats::Native` and `Omnizip::Extraction::Native`; on Python,
  `omnizip._native`; on npm, WebAssembly.
- Any engine error hands the same operation to the pure implementation.
- Force the pure tier: `OMNIZIP_NO_RUST=1` (codecs and archives),
  `OMNIZIP_MICROSOFT_PURE_RUBY=1` (Microsoft formats),
  `OMNIZIP_NESTED_PURE_RUBY=1` (nested extraction); `OMNIZIP_BACKEND=ruby|rust|auto`
  pins the codec tier. `OMNIZIP_FFI_DYLIB=/path/to/libomnizip_ffi` loads a
  specific cdylib build.

On Ruby the cdylib binds through stdlib Fiddle on MRI and the `ffi` gem
elsewhere (JRuby, TruffleRuby), including inside worker Ractors.

## What runs on the engine

- **All codecs** — LZMA/LZMA2/XZ, zstd, brotli, bzip2, DEFLATE, Deflate64,
  PPMd7/PPMd8, LZ4, Snappy, ZPAQ, GLZA, FSST, FLAC, rice++, BLOSC2. Rust is
  the authority for codec output; the pure-Ruby port mirrors it byte for byte
  (PPMd7 included).
- **Archive readers and extraction** — ZIP, 7z, TAR, cpio, ISO, XAR, RAR, MSI
  install paths, and listing metadata.
- **Microsoft formats** — CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB, InstallShield.
- **Nested extraction** — `extract_recursive` in one engine pass.

## The numbers

Measured on an Apple M-series machine, release builds, warm cache, extracting
to resolved install paths:

| Workload | Pure Ruby | Rust engine | Speedup |
|---|---|---|---|
| NUnit MSI — 296 files | 2.21 s | **0.08 s** | 28× |
| Slik SVN MSI — 53 files | 4.80 s | **0.16 s** | 30× |
| Apple 40 MB MSI — 360 unique paths | **fails** (decoder error) | **1.53 s** | — |
| Apple cabinet raw — 499 files | **fails** | **1.21 s** | — |

Against the native tools, honestly: `cabextract` decodes the raw Apple cabinet
in 0.63 s and 7-Zip in 0.62 s — their LZX decoders are hand-tuned C and faster
at raw byte decode. But neither resolves MSI install paths, neither recurses
into nested archives, and neither embeds in a Ruby or Python process without
shelling out. The pure-Ruby path — the same code Fontist ships — could not
extract the 40 MB installer at all.

## Three real bugs benchmarks exposed

Running the same installers through `cabextract` surfaced defects that unit
fixtures had missed:

1. **MSI table streams are column-major.** The engine's parser read them
   row-major, corrupting every cell past the third column of every table.
2. **MS-CFB sector offsets.** Sector *n* sits at `(n + 1) << sector_shift`,
   not `512 + n × sector_size` — the header occupies a full sector unit. Only
   512-byte-sector files coincide; Apple's 40 MB installer (4 KB sectors)
   aborted with "fat loop".
3. **Quadratic bulk extraction.** Per-file extraction re-decoded the file's
   whole folder on every call: 27.9 s for one folder of 912 blocks. A
   single-pass `extract_all` — one decode per folder — took the same run to
   1.2 s.

All three are fixed and regression-tested against the corpus.

## Migrating existing code

### Ruby

```ruby
# Before — two gems, two namespaces
# Gemfile: gem "cabriolet"; gem "excavate"
require "cabriolet"
require "excavate"

Cabriolet::CAB::Decompressor.new.open("example.cab")
Excavate::Archive.new("package.zip").extract
```

```ruby
# After — one gem, one namespace
# Gemfile: gem "omnizip"
require "omnizip"

Omnizip::Formats::CAB::Decompressor.new.open("example.cab")
Omnizip::Extraction::Archive.new("package.zip").extract
```

- Executables `cabriolet` → `omnizip-microsoft`, `excavate` → `omnizip-nested`.
- Environment gates `CABRIOLET_PURE_RUBY=1` → `OMNIZIP_MICROSOFT_PURE_RUBY=1`,
  `EXCAVATE_PURE_RUBY=1` → `OMNIZIP_NESTED_PURE_RUBY=1`.

### Python

```python
# Before
from omnizip import cabriolet, excavate

cab = cabriolet.Cabinet.parse(cab_bytes)
files = excavate.extract(zip_bytes, "hello.zip")
```

```python
# After
from omnizip import microsoft, nested

cab = microsoft.Cabinet.parse(cab_bytes)
files = nested.extract(zip_bytes, "hello.zip")
```

### JavaScript / TypeScript

```js
// Before — separate subpath packages
import initCabriolet, { Cabinet } from "omnizip/cabriolet";
import initExcavate, { extract } from "omnizip/excavate";
```

```js
// After — one entry point
import init, { Cabinet, extract } from "omnizip";

await init();
const cab = new Cabinet(cabBytes);
const files = extract(zipBytes, "hello.zip");
```

### Rust

```toml
# Before
cabriolet = "0.21"
excavate-rs = "0.21"

# After
omnizip = { version = "0.21", features = ["microsoft", "nested"] }
```

## What happens to the old packages

- **RubyGems** — the last standalone `cabriolet` (0.3.10) and `excavate`
  (1.1.10) gems remain installable but are superseded by `omnizip`.
- **PyPI** — `cabriolet` and `excavate-rs` are superseded by `omnizip`.
- **npm** — the unscoped `omnizip` package replaces the `@omnizip/*` names.
- **GitHub** — the old `cabriolet`, `excavate`, `cabriolet-rs` and
  `excavate-rs` repositories are archived; active work lives in
  `omnizip/omnizip-rs` and `omnizip/omnizip`.

The standalone RubyGems releases stay installable, so a Gemfile that still
names `cabriolet` or `excavate` keeps resolving. What changes is where the code
lives and where new work lands: the two families ship as modules of the one
engine, released together with it, and the namespaces above are the ones that
will keep gaining.

## Get started

- Rust: `cargo add omnizip` — [/rust](/rust)
- Ruby: `gem install omnizip` — [/ruby/omnizip](/ruby/omnizip)
- Microsoft formats: [/ruby/formats](/ruby/formats) ·
  [Microsoft formats in Omnizip](/blog/2026-01-15-cabriolet-availability)
- Nested extraction: [/ruby/extraction](/ruby/extraction) ·
  [Nested archive extraction with Omnizip::Extraction](/blog/2026-02-25-excavate-adoption)
- The crate: [The omnizip crate](/blog/2026-08-23-omnizip-rs-announcement)
