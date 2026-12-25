---
title: "Nested archive extraction with Omnizip::Extraction"
date: 2026-02-25
excerpt: "Hand Omnizip::Extraction::Archive an archive — or an installer with archives inside it — and it unpacks to the bottom: recursive extraction, selective filters, and one interface over a dozen formats across Ruby, Python, TypeScript and Rust."
stats:
  - value: "5 years"
    label: "in production inside Fontist"
  - value: "13"
    label: "archive formats behind one interface"
  - value: "1"
    label: "call to extract archives inside archives"
  - value: "∞"
    label: "nesting depth (within reason)"
---

## Born in Fontist

If you've ever installed a font programmatically, you know the real problem
isn't the font — it's the packaging. Fonts arrive as ZIP and 7z and TAR.GZ
and MSI and RPM, and then *inside* those archives, more archives. In 2021 the
[Fontist](https://github.com/fontist/fontist) project needed something that
could unpack whatever it was handed, recursively, without a committee of
format-specific handlers. The extractor that grew there was called Excavate,
and five years of font packages, installers and weird nested distributions
hammered it into exactly the tool this job needs.

## What it does

- **Recursive extraction** — archives inside archives, expanded in place under
  their own paths, with multi-level nesting handled automatically
- **One interface for every format** — ZIP, 7z, TAR, GZIP, XZ, BZIP2, CAB,
  MSI, RPM, PKG, CPIO, XAR, OLE — all behind the same `extract` call
- **Selective extraction** — by file list, glob filter, or arbitrary predicate
- **A CLI** — `omnizip-nested` — for when you just want the files out

## Where it lives

| Runtime | API |
|---|---|
| Ruby | `Omnizip::Extraction::Archive` (engine: `Omnizip::Extraction::Native`) |
| Rust | `omnizip::nested` (the `nested` Cargo feature) |
| Python | `omnizip.nested` — `extract`, `extract_recursive`, `detect` |
| TypeScript | `detect_archive`, `extract`, `extract_recursive` from `omnizip` |

```ruby
require "omnizip"

# Just extract it
Omnizip::Extraction::Archive.new("package.zip").extract

# An installer with archives inside archives
Omnizip::Extraction::Archive.new("installer.msi").extract(recursive_packages: true)

# Only what you need
Omnizip::Extraction::Archive.new("fonts.7z").extract(filter: "**/*.ttf")
Omnizip::Extraction::Archive.new("data.tar.gz").extract(files: ["config/settings.json"])
```

```python
from omnizip import nested

files = nested.extract(open("hello.zip", "rb").read(), "hello.zip")
files = nested.extract_recursive(open("installer.zip", "rb").read(), "installer.zip")
for name, data in files:
    print(name, len(data))
```

```js
import init, { extract_recursive } from "omnizip";

await init();
const files = extract_recursive(nestedBytes, "fonts.zip");
for (const file of files) console.log(file.path, file.content.length);
```

```rust
// Cargo feature: omnizip = { version = "0.21", features = ["nested"] }
// omnizip::nested — recursive walker plus file-list and glob selection
```

```sh
omnizip-nested installer.msi --recursive       # also unpack archives inside it
omnizip-nested fonts.7z --filter '**/*.ttf'    # only matching files
```

## Fast path and fallback

On Ruby the recursive walk runs in the in-gem Rust extension
`Omnizip::Extraction::Native` (magnus over `omnizip::nested`): nested archives
are detected by content and expanded in place, and a sub-archive the engine
cannot parse stays a leaf file. Any engine error falls back to the pure-Ruby
extractors, unchanged; `OMNIZIP_NESTED_PURE_RUBY=1` forces pure Ruby. The same
Rust walker backs the Python, TypeScript and CLI entry points.

## Get started

- Product page: [Omnizip::Extraction](/ruby/extraction)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) ·
  [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip)
