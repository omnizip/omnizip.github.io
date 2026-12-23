---
title: "Ractor-safe Ruby: per-Ractor state, frozen constants and a spec suite that proves it"
date: 2026-12-22
excerpt: "Omnizip 0.4.36 makes the Ruby gem safe to use from Ruby Ractors: every registry, cache and configuration is per-Ractor, every constant is shareable, the Rust FFI tier stays on the main Ractor with a pure-Ruby fallback, and Ruby 3.3 gets a preload warm-up. Eleven new Ractor specs pass on Ruby 3.3, 3.4 and 4.0."
stats:
  - value: "11"
    label: "Ractor spec examples (Ruby 3.3, 3.4, 4.0) — registry, codecs, archives, extraction, format specs"
  - value: "0"
    label: "shared mutable class/module state in Ractor paths (per-Ractor stores + frozen constants)"
  - value: "0.4.36"
    label: "Ruby gem release with Ractor support (ruby + 11 platform gems)"
  - value: "3.3+"
    label: "Ruby versions covered; Omnizip.preload_for_ractor! warms autoloads on Ruby 3.3"
---

Ruby's Ractors isolate mutable state: a non-main Ractor cannot set class or
module instance variables, cannot read unshareable ones, and (on Ruby 3.3)
cannot trigger an autoload or call `Kernel#require`. Omnizip 0.4.36 now
works inside Ractors. The changes are designed so that ordinary code keeps
working unchanged; two environment limits are documented below.

## What was blocking Ractors

- **Registries and lazy caches lived in class ivars** — algorithm, checksum,
  filter, metadata, converter, archive-handler and extraction registries,
  `Rust::Library.instance`, `PluginManager.instance`, format/streaming spec
  caches, and the Rust tables (BZip2 CRC, Zstandard length tables, Galois
  field tables, Huffman fixed codes).
- **Non-shareable constants** — the single-file codec maps held lambdas,
  format GUIDs and magic strings were mutable, and the BCJ/FileMagic tables
  were nested unfrozen arrays.
- **Per-Ractor configuration** — `Formats.verbose`, `Chunked.configuration`,
  `Progress.configuration`, `Temp.configuration`/registry, `Parallel.config`,
  `Profile.registry` and `Formats.algorithm_factory`.
- **FFI and native probes** — Fiddle and the `ffi` gem raise
  `Ractor::UnsafeError` outside the main Ractor; native extension probes
  called `require` from the worker Ractor.
- **lutaml-model** — format-spec deserialization memoized tables in class
  ivars (`Attribute.native_value_types`, legacy `Config.instance`).

## What changed

`Omnizip::RactorState` stores mutable state in the current Ractor's local
storage (shared by threads inside that Ractor, isolated across Ractors).
It was later generalized into the per-Ractor `Omnizip::Context`
(see the [Context architecture](/blog/2026-12-23-context-architecture) post).
Registries resolve built-ins from frozen constant tables on demand, so a
fresh Ractor sees every built-in algorithm/checksum/filter without the
main Ractor's registrations. All constants touched from Ractor code are
deeply frozen; the closure-based single-file maps are now symbol
dispatch to methods. A small compatibility shim makes lutaml-model's
attribute table shareable.

Inside a non-main Ractor, codecs run on the pure-Ruby tier — the Rust
Fiddle/FFI tiers stay main-Ractor only — and native extension probes
report unavailable so the Ruby fallbacks take over. Runtime standard
library requires (`zlib`, `openssl`, `etc`, …) were hoisted to file
top-level so Ruby 3.3 never enters `Kernel#require` in a Ractor.

## Using it

```ruby
Omnizip.preload_for_ractor! if RUBY_VERSION < "3.4"  # Ruby 3.3 autoload warm-up

worker = Ractor.new(data) do |bytes|
  Omnizip::Algorithms::Deflate.decompress(
    Omnizip::Algorithms::Deflate.compress(bytes),
  )
end
worker.value # .take on Ruby 3.x
```

Per-Ractor configuration and registrations are isolated: changing
`Formats.verbose` or registering a codec inside one Ractor never affects
the main Ractor or another worker. Format-spec loading in a Ractor needs
lutaml-model 0.12.29 or newer.

## Specs

`spec/omnizip/ractor_spec.rb` adds eleven examples covering built-in registry
resolution, pure-Ruby codec round-trips (Deflate, LZMA, LZMA2, BZip2,
Zstandard, Deflate64), registry isolation, per-Ractor configuration, the
pure-Ruby backend fallback, ZIP convenience round-trips, format detection
and extraction/parity helpers, gzip nested extraction, lutaml-model format
specs, the plugin manager, and a preload regression check that the walk
stays out of `Lutaml::Store` (which would load rubyzip over the compat
`Zip::*` classes).
