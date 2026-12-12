---
title: "Every gem now carries a Rust engine — and the numbers behind it"
date: 2026-12-12
excerpt: "The Omnizip suite's Ruby gems are no longer pure Ruby with a native option — they ship Rust engines inside the gem itself, precompiled per platform. This post is the full account: the in-gem extension architecture, the release train, the engine work it forced (including three real bugs benchmarking against cabextract exposed), and the measured results."
stats:
  - value: 30×
    label: "faster MSI extraction than the pure-Ruby path"
  - value: 1.5s
    label: "for a 40 MB installer the pure-Ruby path cannot extract"
  - value: 12
    label: "platform gems per release, installed without a compiler"
  - value: 3
    label: "gems carrying in-gem engines: omnizip, cabriolet, excavate"
---

Every Ruby gem in the Omnizip suite — [Omnizip](/ruby/omnizip),
[Cabriolet](/ruby/cabriolet), and [Excavate](/ruby/excavate) — now ships
its Rust engine **inside the gem**. Not as a companion gem you opt into:
the extension is part of the package, compiled at install when a
toolchain is present, precompiled per platform when it is not, and
transparently absent when the runtime cannot load it. The Ruby code you
call is the same; the bytes that come back are the same; the speed is
not.

## The architecture

Each gem carries an `ext/` crate built with [rb-sys] and [magnus], bound
to the engine crates on crates.io:

- **cabriolet** → `cabriolet` (the CAB engine): listing, extraction,
  multi-cabinet search, bulk decode.
- **excavate** → `excavate-rs` (the recursive walker): one-pass
  single-level extraction for every engine-covered format.
- **omnizip** → the `omnizip-ffi` cdylib: codec-level compression and
  whole-archive reads, plus the new MSI install-level surface
  (`ozip_msi_*`).

The tier switch follows one rule everywhere: **the engine takes the
first pass, and the Ruby implementation is the fallback.** An older
cdylib, a JRuby, a machine without the extension — every path degrades
to the pure-Ruby reader without a code change. `CABRIOLET_PURE_RUBY=1`,
`EXCAVATE_PURE_RUBY=1`, and `OMNIZIP_NO_RUST=1` force it explicitly.

Installing is deliberately boring: the platform gems (six platforms ×
four Ruby versions for cabriolet and excavate; twelve platforms for
omnizip) carry the compiled extension, and the source gem's extconf
**falls back to the no-op Makefile when no Rust toolchain exists**
rather than failing the install — a regression the 0.4.18 arm smoke
legs caught and 0.3.6/1.1.6 fixed.

## What benchmarking against cabextract exposed

"Beat the incumbents" starts with running the same files through the
incumbents. On the lessmsi corpus — the installers the Ruby suite has
always been verified against — three real defects surfaced:

1. **MSI table streams are column-major.** The engine's parser read
   them row-major, corrupting every cell past the third column of every
   table. The Ruby parser had it right all along; the port did not.
2. **MS-CFB sector offsets.** The compound-file reader placed sector
   *n* at `512 + n × sector_size`. The spec places it at
   `(n + 1) << sector_shift` — the header occupies a full sector unit.
   Only 512-byte-sector files coincide; Apple's 40 MB installer (4 KB
   sectors) read a garbage FAT and aborted with "fat loop".
3. **Quadratic bulk extraction.** Per-file extraction re-decoded the
   file's whole folder on every call. Apple's installer — one folder,
   912 blocks, hundreds of files — took 27.9 s. A single-pass
   `extract_all` (one decode per folder, cabriolet 0.1.2) took the same
   run to 1.2 s.

All three are fixed, regression-tested against the corpus, and
released: cabriolet 0.1.2 / omnizip 0.21.122 on crates.io; cabriolet
0.3.7, excavate 1.1.7, and omnizip 0.4.20 on RubyGems.

## The numbers

Measured on this machine (Apple M-series, release builds, warm cache),
extracting to resolved install paths:

| Workload | Pure Ruby | Rust engine | Speedup |
|---|---|---|---|
| NUnit MSI — 296 files | 2.21 s | **0.08 s** | 28× |
| Slik SVN MSI — 53 files | 4.80 s | **0.16 s** | 30× |
| Apple 40 MB MSI — 360 unique paths | **fails** (decoder error) | **1.53 s** | — |
| Apple cabinet raw — 499 files | **fails** | **1.21 s** | — |

Against the native tools, honestly: `cabextract` decodes the raw Apple
cabinet in 0.63 s and 7-Zip in 0.62 s — their LZX decoders are
hand-tuned C and faster at raw byte decode. But neither resolves MSI
install paths (they dump cabinet-internal names), neither recurses
into nested archives, and neither is embeddable in a Ruby or Python
process without shelling out. The pure-Ruby path — the same code
Fontist ships — could not extract the 40 MB installer at all.

## The release train

All of this shipped through the pipelines the suite now shares with
[parsanol]: cross-gem builds (oxidize-rb, six platforms plus source),
per-platform smoke installs, Trusted Publishing to RubyGems and
crates.io, token-authenticated wheel uploads to PyPI. Current state:

- **RubyGems**: omnizip 0.4.20, cabriolet 0.3.7, excavate 1.1.7 — every
  platform gem live.
- **crates.io**: `cabriolet` 0.1.2, `excavate-rs` 0.1.0,
  `omnizip-*` 0.21.122 (MSI engine + FFI surface included).
- **PyPI**: `cabriolet` and `excavate-rs` 0.1.x wheels (macOS arm64
  now; the CI matrix adds the rest).

One engine per format, one implementation to fix, and Ruby that gets
out of the way.

[rb-sys]: https://github.com/oxidize-rb/rb-sys
[magnus]: https://github.com/matsadler/magnus
[parsanol]: https://github.com/parsanol/parsanol-ruby
