---
title: "One Omnizip package per runtime"
date: 2026-12-20
category: "Announcements"
excerpt: "The Rust engine, archive formats and recursive extraction now ship inside every runtime package, with precompiled builds and a pure-language fallback."
stats:
  - value: "1"
    label: "One package is provided for each runtime: Rust, Ruby, Python and TypeScript."
  - value: "11 + 15"
    label: "Precompiled Ruby platform gems and Python abi3 wheels are published without a compiler requirement at installation."
  - value: "33"
    label: "The one Rust crate contains 40 feature-gated modules."
  - value: "30×"
    label: "Microsoft Installer (MSI) extraction through the Rust engine is up to 30 times faster than the pure-Ruby path on the measured corpus."
---

## Separate packages and namespaces complicate installation and migration

If you use Omnizip through a language binding, you previously installed separate packages for the compression engine, archive formats and recursive archive extraction, and each component used its own namespace and executable name. Version alignment across those packages required additional release coordination, and you had to know which component supplied a given format.

The archive format modules from Cabriolet and the recursive archive extraction modules from Excavate are now part of `omnizip` in every runtime. Omnizip has consolidated the Rust engine and its bindings into one package per runtime: Rust, Ruby, Python and TypeScript each install one package, and the Rust engine is included inside that package, so `gem install omnizip`, `pip install omnizip` and `npm install omnizip` give you the Rust implementation without a compiler, system library or build step. This article describes the package layout, the public application programming interfaces (APIs), the measured differences between the engine and the pure-Ruby path, and the migration steps for your existing code.

## One package per runtime exposes the engine and the format modules

Every runtime gets the same modules under one package name:

| Runtime | Package | Archive formats | Extraction |
|---|---|---|---|
| Rust | the `omnizip` crate | `omnizip::cab`, `omnizip::chm`, `omnizip::hlp`, `omnizip::lit`, `omnizip::kwaj`, `omnizip::szdd`, `omnizip::oab` and `omnizip::installshield` | `omnizip::extraction` |
| Ruby | the `omnizip` gem | `Omnizip::Formats::CAB`, `CHM`, `HLP`, `LIT`, `KWAJ`, `SZDD`, `OAB` and `InstallShield` | `Omnizip::Extraction` |
| Python | the `omnizip` wheel | `omnizip.Cabinet`, `omnizip.Chm`, `omnizip.Hlp`, `omnizip.Lit` and `omnizip.InstallShield` | `omnizip.extraction` |
| TypeScript | the `omnizip` npm package | `Cabinet`, `Chm`, `Hlp`, `Lit`, `InstallShieldHeader` and `detect_format` | `extraction.detect`, `extraction.extract` and `extraction.extractRecursive` |

The Rust crate at version 0.21 is the complete engine. Every module is a Cargo feature, and the default feature set enables every module, while a trimmed build selects only the modules you need.

```toml
[dependencies]
omnizip = { version = "0.21", default-features = false, features = ["zstd", "zip", "cab", "extraction"] }
```

The former per-family crates remain available on crates.io at version 0.21.136 so existing lockfiles continue to resolve.

## The Rust engine is shipped precompiled inside each package

Every Omnizip package includes the precompiled Rust engine for the supported targets.

- Ruby platform gems cover Linux glibc and musl on x86_64, aarch64 and arm, macOS arm64 and x86_64, and Windows `x64-mingw-ucrt` and `aarch64-mingw-ucrt`, with a pure-Ruby `x64-mingw32` package. The cross-built gems contain native bundles for Ruby application binary interfaces 3.2 through 4.1.
- Python wheels use the `cp310-abi3` interface and cover manylinux and musllinux on x86_64, aarch64, armv7l and i686, with ppc64le, s390x and riscv64 on glibc, macOS universal2, and Windows win32, amd64 and arm64. Fifteen wheels are published.
- The TypeScript and JavaScript package contains one prebuilt WebAssembly module.
- The Rust crate is the engine itself and is installed with `cargo add omnizip`.

No compiler, system library or build step is required for a matching prebuilt artifact. What if your target has no prebuilt artifact? The package still installs and runs on the pure-language implementation, including JRuby, TruffleRuby, an unusual target or a source installation without a Rust toolchain. On Ruby, the extension configuration falls back to a no-op Makefile when no Rust toolchain is present.

## The Rust engine runs first and the pure-language implementation is the fallback

The Rust engine runs first when its extension is loaded: on Ruby through the `omnizip-ffi` cdylib, which binds through the `ffi` gem, and the in-gem native extensions; on Python through `omnizip._native`; and on npm through WebAssembly. An engine error passes the same operation to the pure implementation with the same API and output.

If you need to reproduce a pure-Ruby result or debug an engine mismatch, you can force the pure-language tier with environment variables. `OMNIZIP_NO_RUST=1` forces the pure path for codecs and archives, `OMNIZIP_FORMATS_PURE_RUBY=1` forces it for the archive format layer, and `OMNIZIP_EXTRACTION_PURE_RUBY=1` forces it for extraction. `OMNIZIP_BACKEND=ruby|rust|auto` pins the codec tier, and `OMNIZIP_FFI_DYLIB=/path/to/libomnizip_ffi` loads a specific cdylib build.

The Rust engine handles all codecs, where Rust is the authority for codec output and the pure-Ruby implementation mirrors it byte for byte; the archive formats; and the separate recursive extraction feature.

## Measurements compare the Rust engine with the pure-Ruby path

We measured the results below on an Apple M-series machine in release builds with a warm cache, extracting to resolved install paths.

| Workload | Pure Ruby | Rust engine | Speedup |
|---|---:|---:|---:|
| NUnit MSI, 296 files | 2.21 s | **0.08 s** | 28× |
| Slik SVN MSI, 53 files | 4.80 s | **0.16 s** | 30× |
| Apple 40 MB MSI, 360 unique paths | fails with a decoder error | **1.53 s** | — |
| Apple cabinet raw, 499 files | fails | **1.21 s** | — |

`cabextract` decodes the raw Apple cabinet in 0.63 s and 7-Zip decodes it in 0.62 s because their LZX decoders are hand-tuned C implementations. Neither tool resolves MSI install paths, recurses into nested archives or embeds in a Ruby or Python process without an external process call. The pure-Ruby path couldn't extract the 40 MB installer.

## Existing code migrates by renaming gems, imports, executables and environment variables

If your project uses the former packages, rename the gems, imports, executables and environment variables as shown below.

### The Ruby binding replaces two gems with the omnizip gem

```ruby
# Before: two gems and two namespaces
# Gemfile: gem "cabriolet"; gem "excavate"
require "cabriolet"
require "excavate"
Cabriolet::CAB::Decompressor.new.open("example.cab")
Excavate::Archive.new("package.zip").extract

# After: one gem and one namespace
# Gemfile: gem "omnizip"
require "omnizip"
Omnizip::Formats::CAB::Decompressor.new.open("example.cab")
Omnizip::Extraction::Archive.new("package.zip").extract
```

The executables `cabriolet` and `excavate` are renamed to `omnizip-formats` and `omnizip-extraction`. The environment variable `CABRIOLET_PURE_RUBY=1` becomes `OMNIZIP_FORMATS_PURE_RUBY=1`, and `EXCAVATE_PURE_RUBY=1` becomes `OMNIZIP_EXTRACTION_PURE_RUBY=1`.

### The Python binding replaces two imports with the unified module

```python
# Before
from omnizip import cabriolet, excavate
cab = cabriolet.Cabinet.parse(cab_bytes)
files = excavate.extract(zip_bytes, "hello.zip")

# After
import omnizip
from omnizip import extraction
cab = omnizip.Cabinet.parse(cab_bytes)
files = extraction.extract(zip_bytes, "hello.zip")
```

### The JavaScript and TypeScript binding uses one entry point

```js
// Before: separate subpath packages
import initCabriolet, { Cabinet } from "omnizip/cabriolet";
import initExcavate, { extract } from "omnizip/excavate";

// After: one entry point
import init, { Cabinet, extract } from "omnizip";
```

### The Rust crate replaces two dependencies with one feature-gated crate

```toml
# Before
cabriolet = "0.21"
excavate-rs = "0.21"

# After
omnizip = { version = "0.21", features = ["cab", "extraction"] }
```

## The former standalone packages remain installable but are superseded

- The RubyGems releases `cabriolet` 0.3.10 and `excavate` 1.1.10 remain installable, and `omnizip` supersedes them.
- The PyPI packages `cabriolet` and `excavate-rs` are superseded by `omnizip`.
- The unscoped `omnizip` npm package replaces the `@omnizip/*` package names.
- The `cabriolet`, `excavate`, `cabriolet-rs` and `excavate-rs` GitHub repositories are archived, and active work continues in `omnizip/omnizip-rs` and `omnizip/omnizip`.

Existing Gemfiles that name `cabriolet` or `excavate` continue to resolve. The package names and repository locations change, and new work proceeds in the consolidated packages.

## Limitations and compatibility

The pure-Ruby path couldn't extract the 40 MB Apple installer or the raw Apple cabinet in the measurements above; those workloads need the Rust engine. The former per-family crates stay at 0.21.136; they are superseded by `omnizip` and new work proceeds in the consolidated packages. On platforms with no prebuilt artifact, the package falls back to the pure-language implementation, so the Rust-engine speedups in the table do not apply there. The Ruby, Python and TypeScript packages ship the engine precompiled; the Rust crate is the engine itself, installed with `cargo add omnizip`.

## The packages are available through the following channels

- The Rust crate is installed with `cargo add omnizip` and documented at [/rust](/rust).
- The Ruby gem is installed with `gem install omnizip` and documented at [/ruby](/ruby).
- Archive formats are documented at [/formats](/formats) and in [Omnizip has added support for cabinet, compiled help, eBook and installer archive formats](/blog/2026-01-15-cabriolet-availability).
- Extraction is documented at [/extraction](/extraction) and in [Omnizip has added recursive extraction for nested archives and installers](/blog/2026-02-25-excavate-adoption).
- The Rust crate architecture is described in [The omnizip crate provides compression codecs and archive formats in Rust without unsafe code](/blog/2026-08-23-omnizip-rs-announcement).
