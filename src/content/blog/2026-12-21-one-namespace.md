---
title: "One omnizip, one namespace — Microsoft formats and nested extraction become modules"
date: 2026-12-21
excerpt: "The follow-up to yesterday's consolidation: Cabriolet and Excavate are now modules of omnizip in every runtime — omnizip 0.21.137 on crates.io, omnizip 0.4.34 on RubyGems, omnizip 0.21.137 on PyPI and omnizip 0.21.138 on npm."
category: "Announcements"
stats:
  - value: "1"
    label: "Rust crate: omnizip, 33 feature-gated modules"
  - value: "0"
    label: "Cabriolet / Excavate namespaces left"
  - value: "12"
    label: "precompiled Ruby and Python targets"
  - value: "0"
    label: "compilers required at install"
---

Yesterday's post collapsed the three libraries into one repository per language.
Today the collapse reaches the namespaces themselves: **Cabriolet** and
**Excavate** are now modules of `omnizip` — in Rust, Ruby, Python and
TypeScript — and the old top-level namespaces are gone.

## Rust: one crate, 33 feature-gated modules

`omnizip` 0.21.137 on crates.io is the whole engine. The former family crates
are modules of the one crate: `omnizip::microsoft` (CAB, CHM, HLP, LIT, KWAJ,
SZDD, OAB, InstallShield) and `omnizip::nested` (recursive nested-archive
extraction), alongside the codecs, containers and infrastructure modules.
Every module is a Cargo feature; the default set is everything, and a trimmed
build picks exactly what it needs:

```toml
[dependencies]
omnizip = { version = "0.21", default-features = false, features = ["zstd", "zip"] }
```

The `ozip` CLI and the `omnizip-ffi` cdylib remain workspace members; the old
per-family crates stay on crates.io at 0.21.136 for existing lockfiles.

## Ruby: `Omnizip::Formats` and `Omnizip::Extraction`

The `omnizip` gem 0.4.34 removes the `Cabriolet` and `Excavate` namespaces:

- Microsoft formats: `Omnizip::Formats` — `Omnizip::Formats::CAB`,
  `Omnizip::Formats::CHM`, `Omnizip::Formats::SZDD`, and the rest — backed by
  the in-gem magnus extension `Omnizip::Formats::Native` (`ext/microsoft_native`).
- Nested extraction: `Omnizip::Extraction` — `Omnizip::Extraction::Archive` —
  backed by `Omnizip::Extraction::Native` (`ext/nested_native`).

The executables are `omnizip-microsoft` and `omnizip-nested`, and the native
gates are `OMNIZIP_MICROSOFT_PURE_RUBY` and `OMNIZIP_NESTED_PURE_RUBY`. Both
extensions build on the single `omnizip` crate 0.21.137; all 12 platform gems
ship precompiled.

## Python: `omnizip.microsoft` and `omnizip.nested`

`omnizip` 0.21.137 on PyPI has two new submodules:

```python
from omnizip import microsoft, nested

microsoft.detect(cab_bytes)             # "cab"
nested.extract(zip_bytes, "hello.zip")  # [(name, bytes), ...]
```

The native functions are `detect_microsoft`, `nested_detect`,
`nested_extract` and `nested_extract_recursive`; the package depends on the
single `omnizip` crate.

## TypeScript: one package, one entry point

`omnizip` 0.21.138 on npm exports the whole engine from a single entry point —
codecs, archive containers, Microsoft formats (`detect_microsoft`) and nested
extraction (`detect_archive`, `extract`, `extract_recursive`) — compiled from
the same `omnizip` crate to WebAssembly and published with signed provenance.

## Upgrading

`gem install omnizip` (0.4.34), `pip install omnizip` (0.21.137),
`npm install omnizip` (0.21.138), or `cargo add omnizip` (0.21.137).
