---
title: "One omnizip package for every runtime — and how to migrate"
date: 2026-12-20
excerpt: "Cabriolet and Excavate are now modules of omnizip in every runtime: one Rust crate, one Ruby gem, one Python package, one npm package. Here are the new namespaces, the new entry points, and the before/after for existing code."
category: "Announcements"
stats:
  - value: "1"
    label: "package per runtime — Rust, Ruby, Python, TypeScript"
  - value: "0"
    label: "Cabriolet / Excavate namespaces left"
  - value: "33"
    label: "feature-gated modules in the one Rust crate"
  - value: "0"
    label: "compilers required at install"
---

Cabriolet (Microsoft formats) and Excavate (nested extraction) are now
modules of **omnizip** in every runtime. One package per runtime, one engine,
same precompiled distribution as before:

| Runtime | Package | Microsoft formats | Nested extraction |
|---|---|---|---|
| Rust | `omnizip` crate | `omnizip::microsoft` | `omnizip::nested` |
| Ruby | `omnizip` gem | `Omnizip::Formats` | `Omnizip::Extraction` |
| Python | `omnizip` wheel | `omnizip.microsoft` | `omnizip.nested` |
| TypeScript | `omnizip` npm | `detect_microsoft`, `Cabinet`, `Chm`, `Hlp`, `Lit` | `detect_archive`, `extract`, `extract_recursive` |

## Rust: one crate, 33 feature-gated modules

`omnizip` 0.21.137 on crates.io is the whole engine. Every module is a Cargo
feature; the default set is everything, and a trimmed build picks exactly what
it needs:

```toml
[dependencies]
omnizip = { version = "0.21", default-features = false, features = ["zstd", "zip", "microsoft", "nested"] }
```

The old per-family crates stay on crates.io at 0.21.136 so existing lockfiles
keep resolving.

## Ruby: `Omnizip::Formats` and `Omnizip::Extraction`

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

## Python: `omnizip.microsoft` and `omnizip.nested`

```python
from omnizip import microsoft, nested

microsoft.detect(cab_bytes)                  # "cab"
files = nested.extract(zip_bytes, "hello.zip")
```

The native functions are `detect_microsoft`, `nested_detect`, `nested_extract`
and `nested_extract_recursive`. The wheel depends on the single `omnizip`
crate.

## TypeScript: one package, one entry point

`omnizip` on npm exports the whole engine from a single entry point — codecs,
archive containers, Microsoft formats (`detect_microsoft`, `Cabinet`, `Chm`,
`Hlp`, `Lit`, …) and nested extraction (`detect_archive`, `extract`,
`extract_recursive`) — compiled from the same crate to WebAssembly.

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

## Get started

- Rust: `cargo add omnizip` — [/rust](/rust)
- Ruby: `gem install omnizip` — [/ruby/omnizip](/ruby/omnizip)
- Microsoft formats: [/ruby/formats](/ruby/formats) ·
  [Microsoft formats in Omnizip](/blog/2026-01-15-cabriolet-availability)
- Nested extraction: [/ruby/extraction](/ruby/extraction) ·
  [Nested archive extraction with Omnizip::Extraction](/blog/2026-02-25-excavate-adoption)
