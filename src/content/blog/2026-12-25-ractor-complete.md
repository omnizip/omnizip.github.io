---
title: "Every tier inside a Ractor: PPMd7 in pure Ruby, the engine over ffi, Ractor-safe extensions"
date: 2026-12-25
excerpt: "Omnizip 0.4.43 closes the rest of the Ractor audit: the Rust engine binds per Ractor through the ffi gem (Fiddle is Ractor-unsafe), both native extensions mark themselves Ractor-safe, and PPMd7 is a pure-Ruby port of the engine's model — byte-identical containers, cross-decoding both ways. lutaml is floored at the first Ractor-clean release, and the suite passes on Ruby 4.1."
stats:
  - value: "0.4.43"
    label: "Ruby gem patch — Ractor audit complete (#218, #221, #222, #225); engine unchanged (0.21.143)"
  - value: "1..16"
    label: "PPMd7 context orders where the pure-Ruby tier matches the engine byte for byte"
  - value: "ffi"
    label: "binding worker Ractors use for the Rust engine — every Fiddle call is Ractor-unsafe"
---

## The engine inside a worker Ractor

Fiddle's C extension raises `Ractor::UnsafeError` for every call made
outside the main Ractor — even `Fiddle::Pointer`. The `ffi` gem works.
Since the cdylib keeps no shared state (its only global is a
thread-local error string), one handle per Ractor is safe:
`Rust::Library.open` now gives the main Ractor the Fiddle binding and
every other Ractor its own `FfiLibrary` handle. A worker Ractor's
compressed bytes match the main Ractor's exactly.

The `ffi` gem's `FFI::Library` DSL could not be used as-is: `ffi_lib`
and `attach_function` store their handles in module instance
variables, which Ruby 3.4 and 4.0 refuse to let a non-main Ractor set.
`FfiLibrary.attach` builds its function module without the DSL —
closures over the Ractor-local `DynamicLibrary` provide the same
module surface — so the sixty-entry attach list is unchanged.

## Ractor-safe native extensions

`microsoft_native` and `nested_native` call `rb_ext_ractor_safe(true)`
at init. Both work on caller-owned buffers and keep no shared state, so
the flag is accurate: a worker Ractor parses CABs and runs the nested
extraction walker at native speed. The availability probes no longer
gate on the main Ractor; when a Ruby 3.3 worker cannot `require`, they
fall back to the pure-Ruby readers.

`Omnizip.preload_for_ractor!` now also loads the ffi binding and
requires both extensions on the main Ractor (besides discovering
plugins), so Ruby 3.3 workers reach every tier.

## PPMd7 without the engine

The pure-Ruby PPMd7 was a toy: an order-0 decoder limited to 100
symbols against an encoder with a different, simplified protocol — it
could not round-trip five bytes. It is now a faithful port of the Rust
engine's model: the context tree with the engine's arena sizing and
allocation rules, the 32-bit binary arithmetic coder, and the
`PPMD\0` + order + u32 size container.

The result is byte parity: for text, binary, all-256-value and
repetitive inputs at every order from 1 to 16, the Ruby tier emits the
same container as the engine, decodes the engine's streams, and the
engine decodes its. PPMd7 no longer needs the cdylib. PPMd8 stays
engine-only and raises `Omnizip::RustBackendRequiredError` without it.

## Lutaml floor

Models and format specifications raised `Ractor::IsolationError` inside
a worker with lutaml releases that keep schema metadata in class
instance variables. 0.12.29 is the first release whose metadata is
Ractor-shareable, so the gemspec now floors `lutaml ~> 0.12.29`.

## Ruby 4.1

The suite passes on Ruby 4.1.0-preview2; the platform gems carry the
4.1 ABI. Ruby 4.1 is also the first version that lets a non-main Ractor
set instance variables on a module it created itself — the ffi path
worked there end to end before the DSL-free attach made it work on
3.4 and 4.0 as well.

## Releases

- Ruby gem 0.4.43: ruby platform gem plus the platform gems (both
  native extensions rebuilt with the Ractor-safe marking) on the
  unchanged 0.21.143 engine.
