---
title: "Microsoft formats in Omnizip: CAB, CHM, HLP, LIT and the rest"
date: 2026-01-15
excerpt: "CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB and InstallShield cabinets — read and write, with LZSS, MSZIP, LZX and Quantum. They live in Omnizip::Formats on Ruby, omnizip.microsoft on Python, and the microsoft module of the Rust engine."
stats:
  - value: "8"
    label: "Microsoft formats, read & write"
  - value: "5"
    label: "compression methods — None, LZSS, MSZIP, LZX, Quantum"
  - value: "2"
    label: "help formats with a writer — WinHelp and QuickHelp"
  - value: "30×"
    label: "faster MSI extraction than the pure-Ruby path"
---

## The formats everyone forgot

Microsoft spent the 90s and 2000s shipping a parallel universe of compression
formats, and almost none of it is readable by modern tooling:

- **CAB** — the cabinet files inside Windows installers and updates
- **CHM** — compiled HTML Help, the documentation format of a thousand
  enterprise applications
- **HLP** — Windows Help (3.x through XP) and DOS QuickHelp
- **LIT** — Microsoft Reader eBooks
- **SZDD** and **KWAJ** — the single-file compressors from Microsoft
  installation media (the `.TX_` files)
- **OAB** — Exchange Offline Address Books
- **InstallShield 5+** — cabinet sets with v6 MD5 verification

libmspack reads some of these. cabextract reads some of them. Almost nothing
*writes* any of them — try generating a valid CHM or repairing a multi-part
cabinet set with open tooling and you'll find the cupboard bare.

Omnizip covers the features of libmspack *and* cabextract, then keeps going:
complete bidirectional support for the family, in pure Ruby and in the Rust
engine.

## What is covered

- **CAB** — multi-part cabinet sets, embedded cabinet search, and a salvage
  mode for corrupted files, with all five methods: None, LZSS, MSZIP, LZX and
  Quantum
- **CHM** — extraction *and* creation: rebuild the original HTML
  documentation, or compile new CHM files from HTML sources with LZX
  compression and indexing
- **SZDD** — including the QBasic variant, with automatic filename
  reconstruction (`.TX_` → `.TXT`)
- **KWAJ** — every compression method, preserving or reconstructing original
  filenames
- **HLP** — both WinHelp and QuickHelp; as far as we know, the only library in
  any language that writes both
- **LIT** — non-DRM eBooks
- **OAB** — full and incremental containers, for Exchange migrations
- **InstallShield 5+** — header, volume reader, multi-volume split files,
  MSZIP/LZX chunks and v6 MD5 verification

## Where it lives

One implementation, exposed under the name each runtime uses:

| Runtime | API |
|---|---|
| Ruby | `Omnizip::Formats` — `CAB`, `CHM`, `HLP`, `LIT`, `SZDD`, `KWAJ`, `OAB`, `InstallShield` |
| Rust | `omnizip::microsoft` (the `microsoft` Cargo feature) |
| Python | `omnizip.microsoft` |
| TypeScript | `detect_microsoft`, `Cabinet`, `Chm`, `Hlp`, `Lit` from `omnizip` |

```ruby
require "omnizip"

cab = Omnizip::Formats::CAB::Decompressor.new.open("example.cab")
cab.files.each { |f| puts "#{f.filename}: #{f.length} bytes" }

chm = Omnizip::Formats::CHM::Decompressor.new.open("documentation.chm")
chm.all_files.each { |f| puts f.filename }
```

```python
from omnizip import microsoft

microsoft.detect(cab_bytes)                          # "cab"
cab = microsoft.Cabinet.parse(cab_bytes)
for name, size, folder in cab.files():
    print(name, size, folder)
```

```js
import init, { detect_microsoft, Cabinet } from "omnizip";

await init();
const cab = new Cabinet(cabBytes);
for (const f of cab.files()) console.log(f.name, f.size);
```

```rust
// Cargo feature: omnizip = { version = "0.21", features = ["microsoft"] }
let kind = omnizip::microsoft::detect_bytes(&bytes);
```

## Fast path and fallback

The readers and writers run on the Rust engine first — the in-gem extension
`Omnizip::Formats::Native` on Ruby, `omnizip._native` on Python, WebAssembly on
npm — with the pure-Ruby implementation as the fallback. On the MSI corpus
(Apple M-series, release build, extracting to resolved install paths):

| Workload | Pure Ruby | Rust engine | Speedup |
|---|---|---|---|
| NUnit MSI — 296 files | 2.21 s | **0.08 s** | 28× |
| Slik SVN MSI — 53 files | 4.80 s | **0.16 s** | 30× |
| Apple 40 MB MSI — 360 unique paths | **fails** | **1.53 s** | — |
| Apple cabinet raw — 499 files | **fails** | **1.21 s** | — |

Against the native tools, honestly: `cabextract` decodes the raw Apple cabinet
in 0.63 s and 7-Zip in 0.62 s — their LZX decoders are hand-tuned C and faster
at raw byte decode. But neither resolves MSI install paths, neither recurses
into nested archives, and neither embeds in a Ruby or Python process without
shelling out. The pure-Ruby path could not extract the 40 MB installer at all.

`OMNIZIP_MICROSOFT_PURE_RUBY=1` forces the pure-Ruby readers; without it, an
engine error falls back to the same files and the same API. The command-line
front end is `omnizip-microsoft`.

## Who needs this?

Digital preservation teams migrating legacy documentation. Forensics and
malware research, where installers are the specimen. Packaging teams that need
to *produce* these formats for older toolchains, not just read them. And anyone
maintaining software that still, somehow, in 2026, receives an OAB.

- Product page: [Omnizip::Formats](/ruby/formats)
- Rust crate: [crates.io/crates/omnizip](https://crates.io/crates/omnizip)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) ·
  [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip)
