---
title: "Ractor deep audit: plugins, autoloads, and the 33 stale constants"
date: 2026-12-25
excerpt: "A full audit of every Ractor boundary in the Ruby gem filed eight issues (#218–#225) and fixed six of them in 0.4.42: runtime-published read-only content (Context.share!), a strict preload, plugin discovery split into main-Ractor snapshot plus per-Ractor manager, 33 stale autoload entries removed, PPMd7 refusing to emit unreadable streams, and an autoload-integrity spec that makes stale entries fail CI."
stats:
  - value: "0.4.42"
    label: "Ruby gem patch — Ractor deep audit fixes (engine unchanged, 0.21.143)"
  - value: "33"
    label: "stale cross-namespace autoload entries removed; every remaining autoload resolves"
  - value: "8"
    label: "audit issues filed (#218–#225); follow-ups open for native exts, Rust FFI in Ractors, Ruby PPMd encoders, lutaml floor"
---

## What the audit found

The Context architecture from 0.4.38 gave the gem two categories of
runtime data: **global read-only content** shared by every Ractor and
**context** isolated per Ractor. A deep audit of each boundary — what
code a non-main Ractor can reach, and whether it touches anything Ruby
cannot share — filed eight issues (#218–#225). Six are fixed in this
release.

### Runtime-computed read-only content: `Context.share!`

Constants and frozen tables were shareable, but some read-only data is
computed at runtime. The plugin file list comes from `Gem.find_files`,
and RubyGems keeps its state in class variables: calling it from a
non-main Ractor raises `Ractor::IsolationError`.

`Context.share!(key, value)` (main Ractor only) deep-freezes a value and
publishes it in a frozen table that every Ractor can read through
`Context.shared(key)`; `Context.unshare!(key)` removes it.
`PluginManager#discover_plugins` now finds plugin files once on the
main Ractor — `preload_for_ractor!` triggers the snapshot — and every
other Ractor reads the same list. The per-Ractor manager keeps its own
registrations. `Gem.win_platform?` in the RAR external-command fallback
became `Omnizip::Platform.windows?`.

### A strict preload

`Context.preload!` used to rescue `StandardError` around every
autoload, so a stale autoload entry — registered under a name its file
never defines — was silently swallowed and resurfaced later as a
`NameError` inside a worker Ractor that cannot load anything. It now
raises for stale entries in the `Omnizip` namespace while continuing to
skip optional-dependency failures and dependency namespaces (lutaml
0.12.11 carries its own stale `Register::ModelTreeImporter`).

### 33 stale autoloads, and the lookups they broke

A static pass over every `autoload` call found 33 entries pointing at
files that define a different constant — in `algorithms/lzma2`,
`algorithms/lzma`, `formats/seven_zip`, `zip`, `eta`, `extraction`,
`profiler`, `progress` and `parity`. Because Ruby raises immediately
after a failed autoload (it does not continue the lexical search), the
stale `Formats::SevenZip::FilterRegistry` entry also broke bare
`FilterRegistry` / `AlgorithmRegistry` / `FilterPipeline` references in
the SevenZip coder code. With the stale entries gone those resolve
through the real top-level autoloads. `LZMA2::ChunkManager` loads again
(`LZMA2Const::CHUNK_MAX`, previously an undefined constant), and
`Omnizip::Parallel` is reachable through a top-level autoload.

### Loud failures instead of corrupt output

The pure-Ruby PPMd7 encoder writes streams that even its own decoder
reads as exhausted — verified on a five-byte input. Until the Ruby
encoders land (#221), PPMd7 compression without the Rust engine
(non-main Ractor or `OMNIZIP_NO_RUST=1`) raises
`Omnizip::RustBackendRequiredError` instead of producing unreadable
bytes, and the range-decoder exhaustion message is codec-neutral.

### Smaller fixes

- `ArchiveHandler.available` lists the built-in routes before their
  handler classes load — stable and identical in every Ractor.
- `FiddleLibrary` loads without the `fiddle` gem (optional on Ruby 4.0)
  and holds no unshareable Proc constants.
- `require "fiddle"` happens on first use, not at class load.

## Specs that keep it fixed

`spec/omnizip/autoload_integrity_spec.rb` walks every constant
advertised under `Omnizip` and asserts it resolves; asserts `preload!`
raises on a deliberately stale entry; proves the `Parallel` autoload in
a fresh subprocess; and fails if a RubyGems lookup appears anywhere
outside the main-Ractor discovery path. The Ractor suite gained examples
for the plugin snapshot, the handler list, `Parallel`, the PPMd refusal,
`Context.share!`, and lutaml models (gated on `lutaml >= 0.12.29`).

The audit's remaining issues stay open as follow-ups: ractor-safe native
extensions (#222), per-Ractor Rust FFI handles (#225), the Ruby PPMd
encoders (#221), and the lutaml floor decision (#218).

## Releases

- Ruby gem 0.4.42 (ruby platform gem and the platform gems built from
  the unchanged 0.21.143 engine).
