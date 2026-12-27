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
and MSI and RPM, and then *inside* those archives, more archives. A font
bundle is rarely one file; it is a wrapper around a wrapper, and the thing you
actually want — the outline file — is three levels down.

In 2021 the [Fontist](https://github.com/fontist/fontist) project needed
something that could unpack whatever it was handed, recursively, without a
committee of format-specific handlers. The extractor that grew there was called
Excavate, and five years of font packages, installers and weird nested
distributions hammered it into exactly the tool this job needs. That history is
the reason the edge cases are covered: the corpus was real downloads, not
synthetic fixtures.

The alternative, for most teams, is a shell script: check for `7z` on the
image, run it, parse the listing, run it again with different flags for the
cabinet inside. It works until the binary is missing from the container, until
the output format changes between versions, or until you need the result inside
a Ruby process rather than in a temporary directory. Fontist's problem was
worse than that, because a font package can be any of a dozen wrappers — so the
answer had to be one library that runs wherever the language runs, on MRI,
JRuby and TruffleRuby alike, with no system binaries at all.

## What it does

- **Recursive extraction** — archives inside archives, expanded in place under
  their own paths, with multi-level nesting handled automatically
- **One interface for every format** — ZIP, 7z, TAR, GZIP, XZ, BZIP2, CAB,
  MSI, RPM, PKG, CPIO, XAR, OLE — all behind the same `extract` call
- **Selective extraction** — by file list, glob filter, or arbitrary predicate
- **Self-extracting executables** — CAB and 7-Zip SFX recognised and unpacked,
  because an installer that is really an archive is the normal case here
- **A CLI** — `omnizip-nested` — for when you just want the files out

The "one interface" part is the whole point. Without it, every consumer writes
the same dispatcher: sniff the magic bytes, pick a library, extract, then walk
the output sniffing again. Omnizip::Extraction is that dispatcher, written
once, with the sniffing done on content rather than on file extension — which
matters because a `.tar.gz` renamed to `.bin` is still a gzip stream.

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

Note what the API returns: a flat list of paths relative to the extraction
root, each with its decoded content. The tree structure of the nesting is
preserved in those paths, but you never have to walk it yourself.

## One level, or all the way down

There are two operations, and the difference matters: `extract` unpacks one
level, and `extract_recursive` keeps going. A single-level extract is the right
call when the archive you were handed is the unit of work — you want the files
it contains, including the ones that happen to be archives, left alone as
files. Recursive extraction is the right call when the archive is packaging
rather than payload: the `.msi` you were handed contains a cabinet, which
contains a `.cab`, which contains the font you actually want.

Each layer is handled the way its format asks for. A gzip or xz stream is
decompressed and chained into the inner format it wraps, falling back to a name
derived from the source file when the inner format is not one we recognise.
Container formats — zip, tar, cpio, OLE, XAR — are listed and their entries
extracted at the root. An RPM is opened and its raw payload written out, which
is the cpio stream that carries the package's files. A cabinet is extracted
directly, and a self-extracting executable goes through the embedded-cabinet
search instead, so the `.exe` you downloaded is treated as the cabinet it
contains.

## Selection is not a post-processing step

The three ways of asking for a subset — an explicit file list, a glob filter,
or a predicate — are applied by the walker, not by extracting everything and
discarding. An explicit file list wins over a filter, and either one forces
recursion, because a file you asked for may only exist two levels down. Asking
for something that is not there is an error, not an empty array: a missing name
raises a not-found error carrying the name, and a filter that matches nothing
raises a filter-not-found error carrying the pattern. Silent empty results are
how extraction bugs reach production.

## Fast path and fallback

On Ruby the recursive walk runs in the in-gem Rust extension
`Omnizip::Extraction::Native` (magnus over `omnizip::nested`): nested archives
are detected by content and expanded in place, and a sub-archive the engine
cannot parse stays a leaf file. Any engine error falls back to the pure-Ruby
extractors, unchanged; `OMNIZIP_NESTED_PURE_RUBY=1` forces pure Ruby. The same
Rust walker backs the Python, TypeScript and CLI entry points.

Two details of that walk are worth knowing if you handle untrusted input. The
recursion is bounded: a composite chain — gzip inside gzip inside xz, however
deep an attacker cares to nest it — is capped rather than followed, so a
hostile file cannot turn extraction into an unbounded descent. And a
sub-archive that is not a format we parse is simply left as a file, rather than
guessed at.

## Get started

- Product page: [Omnizip::Extraction](/ruby/extraction)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) ·
  [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip)
