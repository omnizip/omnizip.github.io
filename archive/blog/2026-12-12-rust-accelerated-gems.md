---
# ARCHIVED — not in the blog collection. This note was folded into
# /blog/2026-12-20-one-omnizip ("The Rust engine comes inside the package");
# the original URL redirects there. Kept verbatim, never deleted.
title: "Rust engines inside the packages: precompiled platform gems, wheels and wasm"
date: 2026-12-12
excerpt: "Install omnizip and the Rust engine comes with it — precompiled for eleven Ruby platform targets (ABIs 3.2–4.1), fifteen Python wheels, and WebAssembly on npm. When the engine cannot load, the pure-language reference takes over with the same API and the same bytes."
stats:
  - value: "30×"
    label: "faster MSI extraction than the pure-Ruby path"
  - value: "1.5s"
    label: "for a 40 MB installer the pure-Ruby path cannot extract"
  - value: "11 + 15"
    label: "precompiled Ruby platform gems, Python abi3 wheels — no compiler at install"
  - value: "5"
    label: "Ruby ABIs in every platform gem — 3.2 through 4.1 (4.1 withheld on Windows)"
---

## What changed

Every Omnizip package now ships the Rust engine **precompiled inside the
package**:

- **Ruby** — `gem install omnizip` picks the platform gem for your target:
  Linux glibc and musl on x86_64 / aarch64 / arm, macOS arm64 and x86_64, and
  Windows `x64-mingw-ucrt`, `aarch64-mingw-ucrt` and `x64-mingw32`. Each gem
  carries native bundles for Ruby ABIs 3.2 through 4.1 on Linux and macOS
  and 3.2 through 4.0 on Windows (4.1 is withheld there until magnus
  handles the 64-bit `rb_len_t` ABI).
- **Python** — `pip install omnizip` gets one of fifteen `cp310-abi3` wheels:
  manylinux and musllinux (x86_64, aarch64, armv7l, i686, plus ppc64le, s390x
  and riscv64 on glibc), macOS universal2, Windows win32 / amd64 / arm64.
- **TypeScript / JavaScript** — `npm install omnizip` gets one prebuilt
  WebAssembly module.
- **Rust** — `cargo add omnizip` is the engine itself.

No compiler, no system libraries, no build step on install. And when no
prebuilt artifact matches — JRuby, TruffleRuby, an unusual target, a source
install without a Rust toolchain — the package still installs and runs on the
pure-language reference implementation. On Ruby, a source install's extconf
falls back to a no-op Makefile when there is no Rust toolchain rather than
failing the install.

## The tier rule

Engine first pass, pure-language fallback, same API, same output:

- The Rust engine runs first when its extension is loaded — on Ruby, the
  `omnizip-ffi` cdylib plus the in-gem magnus extensions
  `Omnizip::Formats::Native` and `Omnizip::Extraction::Native`; on Python,
  `omnizip._native`; on npm, WebAssembly.
- Any engine error hands the same operation to the pure implementation.
- Force the pure tier: `OMNIZIP_NO_RUST=1` (codecs and archives),
  `OMNIZIP_MICROSOFT_PURE_RUBY=1` (Microsoft formats),
  `OMNIZIP_NESTED_PURE_RUBY=1` (nested extraction); `OMNIZIP_BACKEND=ruby|rust|auto`
  pins the codec tier. `OMNIZIP_FFI_DYLIB=/path/to/libomnizip_ffi` loads a
  specific cdylib build.

On Ruby the cdylib binds through stdlib Fiddle on MRI and the `ffi` gem
elsewhere (JRuby, TruffleRuby), including inside worker Ractors.

## What runs on the engine

- **All codecs** — LZMA/LZMA2/XZ, zstd, brotli, bzip2, DEFLATE, Deflate64,
  PPMd7/PPMd8, LZ4, Snappy, ZPAQ, GLZA, FSST, FLAC, rice++, BLOSC2. Rust is
  the authority for codec output; the pure-Ruby port mirrors it byte for byte
  (PPMd7 included).
- **Archive readers and extraction** — ZIP, 7z, TAR, cpio, ISO, XAR, RAR, MSI
  install paths, and listing metadata.
- **Microsoft formats** — CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB, InstallShield.
- **Nested extraction** — `extract_recursive` in one engine pass.

## The numbers

Measured on an Apple M-series machine, release builds, warm cache, extracting
to resolved install paths:

| Workload | Pure Ruby | Rust engine | Speedup |
|---|---|---|---|
| NUnit MSI — 296 files | 2.21 s | **0.08 s** | 28× |
| Slik SVN MSI — 53 files | 4.80 s | **0.16 s** | 30× |
| Apple 40 MB MSI — 360 unique paths | **fails** (decoder error) | **1.53 s** | — |
| Apple cabinet raw — 499 files | **fails** | **1.21 s** | — |

Against the native tools, honestly: `cabextract` decodes the raw Apple cabinet
in 0.63 s and 7-Zip in 0.62 s — their LZX decoders are hand-tuned C and faster
at raw byte decode. But neither resolves MSI install paths, neither recurses
into nested archives, and neither embeds in a Ruby or Python process without
shelling out. The pure-Ruby path — the same code Fontist ships — could not
extract the 40 MB installer at all.

## Three real bugs benchmarks exposed

Running the same installers through `cabextract` surfaced defects that unit
fixtures had missed:

1. **MSI table streams are column-major.** The engine's parser read them
   row-major, corrupting every cell past the third column of every table.
2. **MS-CFB sector offsets.** Sector *n* sits at `(n + 1) << sector_shift`,
   not `512 + n × sector_size` — the header occupies a full sector unit. Only
   512-byte-sector files coincide; Apple's 40 MB installer (4 KB sectors)
   aborted with "fat loop".
3. **Quadratic bulk extraction.** Per-file extraction re-decoded the file's
   whole folder on every call: 27.9 s for one folder of 912 blocks. A
   single-pass `extract_all` — one decode per folder — took the same run to
   1.2 s.

All three are fixed and regression-tested against the corpus.

## Get it

- Ruby: `gem install omnizip` — [omnizip.org/ruby/omnizip](/ruby/omnizip)
- Python: `pip install omnizip`
- TypeScript: `npm install omnizip`
- Rust: `cargo add omnizip` — [omnizip.org/rust](/rust)
- Source: [github.com/omnizip/omnizip-rs](https://github.com/omnizip/omnizip-rs) ·
  [github.com/omnizip/omnizip](https://github.com/omnizip/omnizip)
