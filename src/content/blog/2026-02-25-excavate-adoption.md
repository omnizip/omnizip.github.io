---
title: "Omnizip has added recursive extraction for nested archives and installers"
date: 2026-02-25
excerpt: "Omnizip::Extraction expands archives and installers recursively through one interface in Ruby, Rust, Python and TypeScript. The extraction module recognizes 13 archive and package formats by content, supports selective extraction during the walk, and bounds recursive descent for untrusted input. The design originated in Fontist, where it has been used in production for five years."
stats:
  - value: "5 years"
    label: "The extraction design has been used in production inside Fontist for five years."
  - value: "13"
    label: "The module recognizes 13 archive and package formats behind one interface."
  - value: "1"
    label: "One extraction call expands archives contained inside other archives."
  - value: "Bounded"
    label: "Recursive extraction is bounded rather than unbounded for untrusted input."
---

## Font package installation exposes nested packaging as a recurring problem

Installing a font programmatically usually requires unpacking packaging rather than handling a single font file. Fonts arrive as ZIP, 7z, TAR.GZ, Microsoft Installer (MSI) and RPM Package Manager (RPM) archives, and those archives often contain further archives. A font bundle can consist of several nested wrappers, and the outline file that the application needs may sit three levels below the top level.

In 2021, Fontist needed a component that could unpack arbitrary packages recursively without a set of format-specific handlers in every caller. The extractor that was developed for that purpose became the Excavate library and was exercised for five years on real font packages, installers and nested distributions. The edge cases in the implementation therefore come from real downloads rather than synthetic fixtures.

The alternative for many teams is a shell script that checks for `7z` in the container image, runs it, parses the listing and runs it again with different flags for the cabinet inside the archive. That approach fails when the binary is absent from the container, when output formats change between tool versions, or when the result must be processed inside a Ruby process rather than in a temporary directory.

## The extraction engine walks nested archives behind one extraction interface

The interface provides recursive extraction, unified format handling, selective extraction and recognition of self-extracting executables.

- Recursive extraction expands archives inside archives in place under their own paths and handles multiple nesting levels automatically.
- The same extraction call handles ZIP, 7z, TAR, GZIP, XZ, BZIP2, cabinet (CAB), MSI, RPM, PKG, CPIO, XAR and OLE formats.
- Selective extraction accepts a file list, a glob filter or an arbitrary predicate and applies the selection during the walk, so files that do not match are not extracted and discarded.
- CAB and 7-Zip self-extracting executables are recognized and unpacked because installers frequently carry embedded archives.
- The command-line interface `omnizip-extraction` exposes the same operations outside a language runtime.

The unified interface removes the repeated dispatcher that every consumer would otherwise write: sniff the magic bytes, select a library, extract the payload and walk the output to sniff again. The detection uses content rather than the file extension, so a TAR.GZ file renamed to `.bin` remains a gzip stream to the extractor.

## The four bindings expose the extractor through matching application programming interfaces (APIs)

| Runtime | API |
|---|---|
| Ruby | `Omnizip::Extraction::Archive`, with the Rust engine in `Omnizip::Extraction::Native` |
| Rust | `omnizip::extraction` under the `extraction` Cargo feature |
| Python | `omnizip.extraction`, with `extract`, `extract_recursive` and `detect` |
| TypeScript | `detect_archive`, `extract` and `extract_recursive` from `omnizip` |

```ruby
require "omnizip"

Omnizip::Extraction::Archive.new("package.zip").extract
Omnizip::Extraction::Archive.new("installer.msi").extract(recursive_packages: true)
Omnizip::Extraction::Archive.new("fonts.7z").extract(filter: "**/*.ttf")
Omnizip::Extraction::Archive.new("data.tar.gz").extract(files: ["config/settings.json"])
```

```python
from omnizip import extraction

files = extraction.extract(open("hello.zip", "rb").read(), "hello.zip")
files = extraction.extract_recursive(open("installer.zip", "rb").read(), "installer.zip")
for name, data in files:
    print(name, len(data))
```

```js
import init, { extraction } from "omnizip";

await init();
const files = extraction.extractRecursive(nestedBytes, "fonts.zip");
for (const file of files) console.log(file.path, file.content.length);
```

```sh
omnizip-extraction installer.msi --recursive
omnizip-extraction fonts.7z --filter '**/*.ttf'
```

The API returns a flat list of paths relative to the extraction root, each with its decoded content. The nesting remains visible in the paths, so the caller does not need to walk the tree separately. This article describes the format layer in the current unified `omnizip` packages.

## Selection and recursive extraction are applied during extraction

`extract` unpacks one level, while `extract_recursive` continues through nested archives. A single-level extraction is appropriate when the archive itself is the unit of work and nested archives should remain as files. Recursive extraction is appropriate when the archive is packaging rather than payload, such as an MSI file that contains a cabinet which contains the required font.

Each layer is handled according to its format. A gzip or xz stream is decompressed and passed to the inner format it wraps. Container formats such as ZIP, TAR, CPIO, OLE and XAR are listed and their entries are extracted at the root. An RPM payload is written out as a cpio stream, a cabinet is extracted directly, and a self-extracting executable is processed through the embedded-cabinet search.

The file list, glob filter and predicate are applied by the walker rather than after extracting every file. An explicit file list takes precedence over a filter, and either option forces recursion because a requested file may exist only below the top level. A missing requested name raises a not-found error that carries the name, and a filter that matches nothing raises a filter-not-found error that carries the pattern. The implementation does not return a silent empty result.

## The Rust engine supplies the fast path and a bounded recursive walk

On Ruby, the recursive walk runs in the in-gem Rust extension `Omnizip::Extraction::Native`, which uses magnus over `omnizip::extraction`. Nested archives are detected by content and expanded in place, and a sub-archive that the engine cannot parse remains a leaf file. An engine error falls back to the pure-Ruby extractors unchanged, and `OMNIZIP_EXTRACTION_PURE_RUBY=1` forces the pure-Ruby path. The same Rust walker backs the Python, TypeScript and command-line entry points.

Two boundaries apply to untrusted input. Recursive descent is capped, so a composite chain such as a gzip stream inside a gzip stream inside an xz stream cannot cause unbounded descent. A sub-archive whose format the engine does not parse remains a file rather than being guessed at.

## The product and source links are listed below

- The Ruby product page is [Omnizip::Extraction](/ruby/extraction).
- The Rust and Ruby source repositories are [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) and [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip).
