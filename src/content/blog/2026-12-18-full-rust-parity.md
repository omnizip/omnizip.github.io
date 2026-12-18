---
title: "Full Rust parity — every reader in the Omnizip suite now runs on the Rust engine"
date: 2026-12-18
excerpt: "A week ago the gems started carrying Rust engines. Today the routing is complete: cabriolet 0.3.9 sends all eight Microsoft format readers through the cabriolet crate 0.1.5, omnizip 0.4.25 routes format-reader extraction through the archive tier, and excavate 1.1.9 extracts nested archives recursively in one engine pass — with pure Ruby as the fallback under every path."
stats:
  - value: "8"
    label: "Microsoft formats on the Rust engine (cabriolet 0.1.5)"
  - value: "0.3.9"
    label: "cabriolet — every format reader routed"
  - value: "0.4.25"
    label: "omnizip — format-reader extraction on the archive tier"
  - value: "1.1.9"
    label: "excavate — native recursive extraction"
---

A week ago we [told the story](/blog/2026-12-12-rust-accelerated-gems) of the
in-gem Rust engines: precompiled per platform, transparently absent when the
runtime cannot load them, and always backed by the pure-Ruby implementation.
That post covered the architecture and the first routings. This one covers
the rest of the wiring.

As of today's releases — **cabriolet 0.3.9**, **omnizip 0.4.25** and
**excavate 1.1.9** — every Ruby gem in the suite runs its format readers and
extractors on the Rust engine first. The rule is unchanged: the engine takes
the first pass, and any error or missing library falls back to pure Ruby.

## Cabriolet 0.3.9: all eight format readers on cabriolet 0.1.5

The cabriolet gem's magnus extension now binds the `cabriolet` crate at
**0.1.5** and routes every reader through it: **CAB**, **CHM**, **LIT**,
**HLP** (QuickHelp and WinHelp), **SZDD**, **KWAJ**, **OAB** and
**InstallShield 5+** cabinet sets. `CABRIOLET_PURE_RUBY=1` forces the Ruby
readers; without it an engine parse error falls back to the same files and
the same API.

Getting there meant completing the Rust crate:

- **CHM and LIT readers** — ITSF/ITSP parsing, PMGL directory entries, and
  full-section LZX decoding through ControlData and the reset table. LIT
  unencrypted LZX sections extract byte-identically; DRM sections remain
  explicitly unsupported.
- **HLP** — QuickHelp Huffman trees and Zeck LZ77 for WinHelp 3.x/4.x.
- **InstallShield 5+** — header, volume reader, multi-volume split files,
  MSZIP/LZX chunks and v6 MD5 verification.
- **SZDD, KWAJ, OAB** — all compression modes and the LZSS factory
  defaults, with OAB full and incremental containers.
- **The CAB write side** — MSZIP, LZX and Quantum block encoders
  byte-identical to the Ruby reference, the CAB writer, plus a validator,
  modifier, repairer/salvage mode and a streaming API.

That makes the `cabriolet` crate a complete read/write port, and the Ruby gem
a thin, fallback-capable layer over it. The same crate also ships Python
and WASM bindings; it is on crates.io at 0.1.5.

## Omnizip 0.4.25: format-reader extraction joins the archive tier

The omnizip gem already read whole archives through the cdylib's
`ozip_arch_*` surface. The 0.4.25 release moves per-format reader extraction
onto it: the **ZIP, 7z, TAR, cpio, ISO and XAR** readers now resolve each
file's bytes through `Omnizip::Backends.archive_read_entry`
(`ozip_arch_read_entry` in the cdylib), with the Ruby readers as the
fallback. RAR and the MSI install-level surface (`ozip_msi_*`) were already
routed.

The Rust side of this release came with it: write-side parity gaps closed
across ZIP, TAR, cpio and XAR; the FFI grew raw LZMA/LZMA2, filter and
checksum surfaces plus the RAR4 STORE writer; and the gem gained an
`ffi`-gem binding (Fiddle → ffi → pure Ruby) so JRuby and TruffleRuby can
use the same cdylib. The cdylibs are the `omnizip-ffi` crate at **0.21.127**.

## Excavate 1.1.9: recursive extraction in one engine pass

Excavate's recursive extraction path now has a native route: the magnus
extension exposes `extract_recursive` from `excavate-rs` **0.1.1**, and the
Ruby recursion step uses it when the native tier is loaded. Nested archives
are detected by content and expanded in place under their own paths; a
sub-archive the engine cannot parse stays a leaf file. Older native binaries
or engine errors fall back to the Ruby recursion path, unchanged.

`excavate-rs` 0.1.1 also carries the recursive walker, file-list and glob
selection with Ruby `fnmatch` semantics, and MSI install-path / OLE
extraction parity. The Python and WASM bindings expose `extract_recursive`
too.

## The fallback is the contract

Each tier keeps the same three-way rule:

- the engine runs first when the extension or cdylib is loaded;
- any engine error hands the same operation to the pure-Ruby path;
- `CABRIOLET_PURE_RUBY=1`, `EXCAVATE_PURE_RUBY=1` and `OMNIZIP_NO_RUST=1`
  force pure Ruby explicitly.

Pure Ruby still runs everywhere Ruby runs — MRI, JRuby, TruffleRuby, any
platform. The engine is the fast first pass, not a new dependency on a
toolchain: platform gems carry the compiled extensions, and a source install
without Rust still installs and falls back.

## Get it

- RubyGems: `omnizip` 0.4.25, `cabriolet` 0.3.9, `excavate` 1.1.9
- crates.io: `cabriolet` 0.1.5, `excavate-rs` 0.1.1, `omnizip-*` 0.21.127
- Product pages: [Omnizip](/ruby/omnizip), [Cabriolet](/ruby/cabriolet),
  [Excavate](/ruby/excavate), [omnizip-rs](/rust)
- Benchmarks: [Calgary against the reference tools](/blog/2026-12-18-compression-benchmarks)
