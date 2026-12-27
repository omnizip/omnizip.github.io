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

The five compression methods are the part that makes the family hard. **None**
is storage. **LZSS** is a 4 KB window with three modes. **MSZIP** is plain
DEFLATE, RFC 1951, which is the one method every library gets right.
**LZX** is the interesting one — a windowed LZ77 variant with Intel E8
call-target preprocessing — and **Quantum** is adaptive arithmetic coding.
Getting these right in both directions is what turns "read some archives" into
a usable library.

Seven of the eight formats are complete read/write; InstallShield cabinet sets
are read and extracted. Each reader is a translation of the Ruby reference,
so the behaviour you get from Ruby is the behaviour you get from Python,
TypeScript and Rust.

## The Rust engine behind it

Every format reader runs on the Rust engine first — `omnizip::microsoft` is
the Microsoft-formats module of the `omnizip` crate (Cargo feature
`microsoft`), shared with the Python and TypeScript bindings. Eight of eight
readers are on the engine, and the bulk CAB path is 25× faster there than on
the pure-Ruby implementation.

The Rust module carries more than readers. It has the CAB writer, with MSZIP,
LZX and Quantum encoders that are byte-identical to the Ruby reference, plus a
validator, a modifier, a repairer/salvage path and a streaming API. The
validator reports at three depths — quick (magic bytes only), standard
(structure plus checksums) and thorough (structure, checksums, full
decompression and path checks). The modifier adds, updates, removes and
renames files in place. The repairer rebuilds what it can; the salvage path
extracts the recoverable files from a damaged cabinet without rebuilding it.

Compatibility is measured rather than asserted: 73 parity tests against
libmspack, with 100% compatible extraction. The command-line front end is
`omnizip-microsoft`, with more than 30 commands covering the whole surface.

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

The Ruby surface goes further than reading. A multi-part cabinet set is two
decompressor calls and an append; creating a cabinet is a compressor you hand
files to; an installer is a decompressor and a search for the cabinet embedded
inside it:

```ruby
# Multi-part CABs
cab1 = decompressor.open("disk1.cab")
cab2 = decompressor.open("disk2.cab")
decompressor.append(cab1, cab2)
decompressor.extract_all(cab1, "output/")

# Search for embedded CABs — an .exe is usually a cabinet in disguise
cabinet = decompressor.search("installer.exe")
while cabinet
  puts "Cabinet at offset #{cabinet.base_offset}"
  cabinet = cabinet.next
end

# Create a CAB
compressor = Omnizip::Formats::CAB::Compressor.new
compressor.add_file("README.txt")
compressor.generate("output.cab", compression: :mszip)

# Create a CHM from HTML
chm = Omnizip::Formats::CHM::Compressor.new
chm.add_file("index.html", "/index.html", section: :compressed)
chm.generate("help.chm", window_bits: 16)
```

The same three operations exist on the other runtimes — `Cabinet.parse` for
reading, `detect_microsoft` for sniffing a buffer before you commit to an
API, and the CLI when you just want the files out:

```sh
omnizip-microsoft list documentation.chm        # format auto-detected
omnizip-microsoft extract setup.cab output/
omnizip-microsoft extract damaged.cab --salvage  # CAB only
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
