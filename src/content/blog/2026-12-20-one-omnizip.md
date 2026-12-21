---
title: "One omnizip, one repository per language"
date: 2026-12-20
excerpt: "Cabriolet, Excavate and Omnizip are now one family: one Rust workspace, one omnizip Ruby gem, one omnizip Python package and one omnizip npm package — the same engine, one repository per language."
category: "Announcements"
stats:
  - value: "4"
    label: "language repos: Rust, Ruby, Python, TypeScript"
  - value: "1"
    label: "engine: the Rust workspace"
  - value: "12"
    label: "precompiled wheel and gem targets"
  - value: "0"
    label: "compilers required at install"
---

> **Update (2026-12-21):** the follow-up release flattened the remaining namespaces:
> Cabriolet is now `Omnizip::Formats` / `omnizip::microsoft` / `omnizip.microsoft` and
> Excavate is `Omnizip::Extraction` / `omnizip::nested` / `omnizip.nested`. See
> [One omnizip, one namespace](/blog/2026-12-21-one-namespace).

Today we are collapsing the Omnizip family — **Omnizip**, **Cabriolet** and
**Excavate** — into a single library under one package name per runtime, with
one repository for each language. The Rust engine is the core; every language
binding ships precompiled artifacts and exposes the same implementation.

## The short version

- **Rust**: `omnizip/omnizip-rs` is the single Rust repository. The `cabriolet`
  (Microsoft CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB, InstallShield) and
  `excavate-rs` (recursive nested-archive extraction) crates now live in the
  same workspace as the 32 `omnizip-*` codec/container crates, the `ozip` CLI
  and the `omnizip-ffi` C ABI cdylib.
- **Ruby**: `omnizip/omnizip` is the single Ruby gem repository. The
  `omnizip` gem bundles the former Cabriolet and Excavate libraries, their
  executables and both magnus native extensions. `require "omnizip"` loads
  all three; `::Cabriolet` and `::Excavate` remain the top-level namespaces,
  with `Omnizip::Cabriolet` and `Omnizip::Excavate` aliases.
- **Python**: `omnizip/omnizip-py` publishes a single `omnizip` package with
  two submodules: `omnizip.cabriolet` and `omnizip.excavate`.
- **TypeScript / JavaScript**: `omnizip/omnizip-ts` publishes a single
  `omnizip` npm package with two entry points: `omnizip/cabriolet` and
  `omnizip/excavate`.

The separate `cabriolet` and `excavate` gems, the `cabriolet-rs` and
`excavate-rs` crate repositories and the split Python/TypeScript packages are
superseded by this layout.

## One engine, four bindings

The three libraries always shared the same goal — one robust implementation
of compression and archive handling for every runtime, without a compiler at
install time — but maintaining separate repositories duplicated CI, release
tooling, fixtures and conformance harnesses.

Now the dependency direction is simple:

1. **Rust** carries the algorithms and formats (`omnizip-*`, `cabriolet`,
   `excavate-rs`), verified byte-for-byte against the Ruby reference and the
   upstream CLIs.
2. **Ruby** wraps the codecs through the `omnizip-ffi` cdylib and carries the
   two in-gem magnus extensions built from the `cabriolet` and `excavate-rs`
   crates — twelve precompiled platform gems, no Rust toolchain needed on
   `gem install`.
3. **Python** builds one abi3 PyO3 extension (`omnizip._native`) over the
   same Rust crates, shipping wheels for twelve targets: manylinux and
   musllinux (x86_64, aarch64, plus best-effort armv7/ppc64le/s390x/riscv64),
   macOS arm64/x86_64, and Windows amd64/arm64.
4. **TypeScript / JavaScript** compiles the same crates to WebAssembly with
   wasm-bindgen and publishes one npm package containing both modules.

Because every binding shares one engine, a format fix or a speedup lands in
one place and reaches Ruby, Python and TypeScript together.

## Installing the unified packages

Ruby:

```ruby
# Gemfile: gem "omnizip"
gem install omnizip

require "omnizip"

cab = Cabriolet::CAB::Decompressor.new.open("example.cab")
cab.files.each { |f| puts "#{f.filename}: #{f.length} bytes" }

Excavate::Archive.new("package.zip").files(recursive_packages: true) do |path|
  puts path
end
```

Python:

```python
# pip install omnizip
from omnizip import cabriolet, excavate

cab = cabriolet.Cabinet.parse(open("simple_none.cab", "rb").read())
for name, size, folder in cab.files():
    print(name, size, folder)

files = excavate.extract(open("hello.zip", "rb").read(), "hello.zip")
```

TypeScript / JavaScript:

```js
// npm install omnizip
import initCabriolet, { Cabinet, detect } from "omnizip/cabriolet";
import initExcavate, { extract } from "omnizip/excavate";

await initCabriolet();
await initExcavate();

const cab = new Cabinet(cabBytes);
const files = extract(zipBytes, "hello.zip");
```

Rust:

```toml
[dependencies]
omnizip-lzma = "0.21"
cabriolet = "0.21"
excavate-rs = "0.21"
```

## What happens to the old packages

- **RubyGems**: `omnizip` is the maintained gem. The last standalone
  `cabriolet` (0.3.10) and `excavate` (1.1.10) gems remain installable but
  are superseded.
- **PyPI**: `omnizip` is the maintained distribution; the `cabriolet` and
  `excavate-rs` distributions are superseded. In the unified package the
  modules are `omnizip.cabriolet` and `omnizip.excavate`.
- **npm**: the unscoped `omnizip` package replaces the `@omnizip/*` names,
  using subpath exports (`omnizip/cabriolet`, `omnizip/excavate`).
- **GitHub**: the old `cabriolet`, `excavate`, `cabriolet-rs` and
  `excavate-rs` repositories are archived; their open work moved to
  `omnizip/omnizip-rs`.

For existing Ruby code, the migration is a Gemfile line and a `require`:

```ruby
# before
gem "cabriolet"
gem "excavate"
require "excavate"
Excavate::Archive.new("package.zip").extract

# after
gem "omnizip"
require "omnizip"
Excavate::Archive.new("package.zip").extract
```

## What this means for distribution

Every package remains **precompiled**: platform gems for Ruby, abi3 wheels
for Python, and prebuilt WebAssembly for npm. Install nothing extra, compile
nothing. Publishing runs through OIDC trusted publishing — the Ruby gem from
`omnizip/omnizip`, the Python wheels and npm package from their new
repositories — so there are no long-lived registry tokens to rotate.

_One package name per runtime. One repository per language. One engine._
