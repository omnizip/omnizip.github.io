---
title: "Cabinet, help, eBook and installer formats are now available"
date: 2026-01-15
excerpt: "Omnizip reads and writes eight archive and help formats, from CAB and CHM to LIT and InstallShield, through one Rust engine and its bindings."
stats:
  - value: "8"
    label: "Omnizip supports eight archive and help formats."
  - value: "5"
    label: "The formats use five compression methods: None, LZSS, MSZIP, LZX and Quantum."
  - value: "2"
    label: "The WinHelp and QuickHelp help formats have writers."
  - value: "30×"
    label: "Microsoft Installer (MSI) extraction through the Rust engine is up to 30 times faster than the pure-Ruby path on the measured corpus."
---

## Cabinet, help, eBook and installer archive formats remain in use in installers and documentation

Do you still ship installers or documentation that contain `.cab`, `.chm`, `.hlp` or `.lit` files? Cabinet files, compiled HTML Help, Windows Help, LIT eBooks, single-file compressed installation media, Offline Address Books and InstallShield cabinet sets remain present in installers, enterprise documentation, Exchange data and legacy media. `libmspack` and `cabextract` read some of these formats, while tools that create valid CHM files or rebuild multi-part cabinet sets are rare.

Omnizip has added support for cabinet, compiled help, eBook and installer archive formats in both the pure-Ruby reference implementation and the Rust engine. If you maintain an installer pipeline, migrate legacy documentation or inspect Exchange data, you can read, validate, modify, repair and salvage these formats through the unified Omnizip API. Our implementation covers the formats supported by `libmspack` and `cabextract`, and it adds writers, validation, modification, repair and salvage operations. This article describes the format layer in the current unified `omnizip` packages.

## Omnizip reads and writes eight archive and help format families

You can work with all eight families through the same API:

| Format | Scope |
|---|---|
| CAB | Multi-part cabinet sets, embedded-cabinet search, salvage mode and the five methods None, LZSS, MSZIP, LZX and Quantum |
| CHM | Extraction and creation of compiled HTML Help files |
| HLP | WinHelp and QuickHelp, including writers |
| LIT | LIT eBooks without Digital Rights Management (DRM) |
| SZDD | Compression and decompression, including the QBasic variant and automatic filename reconstruction from `.TX_` to `.TXT` |
| KWAJ | All compression methods, with preservation or reconstruction of original filenames |
| OAB | Full and incremental Exchange Offline Address Books |
| InstallShield 5 and later | Header, volume reader, multi-volume split files, MSZIP and LZX chunks and version 6 MD5 verification |

Seven of the eight formats are complete in both directions; InstallShield cabinet sets are read and extracted. The five compression methods range from plain storage and a 4 KiB-window LZSS to MSZIP over DEFLATE, LZX with x86 call-target preprocessing, and Quantum adaptive arithmetic coding.

## The Ruby, Rust, Python and TypeScript bindings expose the formats through one application programming interface (API)

The same formats read through any binding. Choose the runtime you use:

| Runtime | API |
|---|---|
| Ruby | `Omnizip::Formats` with `CAB`, `CHM`, `HLP`, `LIT`, `SZDD`, `KWAJ`, `OAB` and `InstallShield` |
| Rust | `omnizip::cab`, `omnizip::chm`, `omnizip::hlp`, `omnizip::kwaj`, `omnizip::lit`, `omnizip::oab`, `omnizip::szdd` and `omnizip::installshield` top-level modules |
| Python | `omnizip.Cabinet`, `omnizip.Chm`, `omnizip.Hlp`, `omnizip.Lit` and `omnizip.InstallShield` at top level |
| TypeScript | `Cabinet`, `Chm`, `Hlp`, `Lit` and `InstallShieldHeader` from `omnizip`, with `detect_format` |

```ruby
require "omnizip"

cab = Omnizip::Formats::CAB::Decompressor.new.open("example.cab")
cab.files.each { |file| puts "#{file.filename}: #{file.length} bytes" }

chm = Omnizip::Formats::CHM::Decompressor.new.open("documentation.chm")
chm.all_files.each { |file| puts file.filename }
```

```python
import omnizip

omnizip.detect(cab_bytes)
cab = omnizip.Cabinet.parse(cab_bytes)
for name, size, folder in cab.files():
    print(name, size, folder)
```

```js
import init, { detect_format, Cabinet } from "omnizip";

await init();
const kind = detect_format(cabBytes);
const cab = new Cabinet(cabBytes);
for (const file of cab.files()) console.log(file.name, file.size);
```

```rust
// Cargo feature: omnizip = { version = "0.21", features = ["cab"] }
let kind = omnizip::format_support::detect::detect_format(&bytes);
```

The Ruby API also writes files. A multi-part cabinet set is assembled from two decompressor objects and an append call, a cabinet is created through a compressor, and an embedded cabinet is located inside an installer through the search API.

```ruby
cab1 = decompressor.open("disk1.cab")
cab2 = decompressor.open("disk2.cab")
decompressor.append(cab1, cab2)
decompressor.extract_all(cab1, "output/")

cabinet = decompressor.search("installer.exe")
while cabinet
  puts "Cabinet at offset #{cabinet.base_offset}"
  cabinet = cabinet.next
end

Omnizip::Formats::CAB::Compressor.new.tap { |compressor|
  compressor.add_file("README.txt")
  compressor.generate("output.cab", compression: :mszip)
}
```

## The Rust engine supplies validation, repair and salvage operations

Every format reader runs on the Rust engine first through the top-level format modules (`omnizip::cab`, `omnizip::chm`, `omnizip::hlp`, `omnizip::lit`, `omnizip::kwaj`, `omnizip::oab`, `omnizip::szdd` and `omnizip::installshield`), which are modules of the shared `omnizip` crate and also back the Python and TypeScript bindings. The engine contains the writers, which produce output byte-identical to the Ruby reference, a validator at quick, standard and thorough depths, a modifier that adds, updates or removes files in place, and a repair and salvage path. We measure compatibility with 73 parity tests against `libmspack`, which report 100% compatible extraction. The command-line front end is `omnizip-formats`, with more than 30 commands across the interface.

What happens when a damaged archive cannot be opened? The validator, modifier and repair path let the same API that extracts a clean installer report why the archive cannot be opened.

## The Rust path is faster than the pure-Ruby implementation on the measured corpus

The readers and writers run on the Rust engine first through the in-gem extension `Omnizip::Formats::Native` on Ruby, `omnizip._native` on Python and WebAssembly on npm, with the pure-Ruby implementation as the fallback. We measured the results below on an Apple M-series machine in release builds, extracting to resolved install paths.

| Workload | Pure Ruby | Rust engine | Speedup |
|---|---|---|---:|
| NUnit MSI, 296 files | 2.21 s | **0.08 s** | 28× |
| Slik SVN MSI, 53 files | 4.80 s | **0.16 s** | 30× |
| Apple 40 MB MSI, 360 unique paths | fails | **1.53 s** | — |
| Apple cabinet raw, 499 files | fails | **1.21 s** | — |

`cabextract` decodes the raw Apple cabinet in 0.63 s and 7-Zip decodes it in 0.62 s, because their LZX decoders are hand-tuned C implementations. Neither tool resolves MSI install paths, recurses into nested archives or embeds in a Ruby or Python process without an external process call. The pure-Ruby path couldn't extract the 40 MB installer.

Setting `OMNIZIP_FORMATS_PURE_RUBY=1` forces the pure-Ruby readers. Without that variable, an engine error falls back to the pure-language implementation and the same API returns the same files. If you target a platform without a prebuilt native extension, this fallback is what keeps the library usable.

## Limitations and compatibility

The scope is explicit. Seven of the eight formats are complete in both directions; InstallShield cabinet sets are read and extracted but not written. The LIT support covers LIT eBooks without Digital Rights Management (DRM). The pure-Ruby path couldn't extract the 40 MB Apple installer or the raw Apple cabinet in the measurements above, so those workloads need the Rust engine. Which formats have writers? CAB, CHM, HLP, LIT, SZDD, KWAJ and OAB work in both directions; InstallShield remains read-only.

## The formats serve preservation, forensics and packaging workflows

If you work in digital preservation, you can use the readers and validators when migrating legacy documentation. Forensics and malware research teams inspect installers as evidence. Packaging teams need to produce these formats for older toolchains rather than only read them, and maintainers of software that receives Offline Address Books still require OAB support. The validator, modifier and repair path allow the same API that extracts a clean installer to report why a damaged archive cannot be opened.

## The product and source links are listed below

- The Ruby product page is [Omnizip::Formats](/formats).
- The Rust and Ruby source repositories are [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) and [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip).
