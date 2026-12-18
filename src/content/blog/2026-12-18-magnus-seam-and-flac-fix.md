---
title: "The magnus seam — how the Ruby gems call Rust, and the FLAC partition bug"
date: 2026-12-18
excerpt: "Two binding models, one rule: the Rust engine takes the first pass and the pure-Ruby implementation is the contract. A look at how the suite's magnus extensions and the omnizip-ffi cdylib are wired — error mapping, ABI staging, model bridging — and at the FLAC partition-order bug today's conformance work caught along the way."
stats:
  - value: "2"
    label: "binding models: magnus extensions + the omnizip-ffi cdylib"
  - value: "235"
    label: "samples in the FLAC tail block that exposed #831"
  - value: "0"
    label: "engine errors that reach a caller when Ruby can parse it"
  - value: "4"
    label: "ABI-scoped native binaries staged per platform gem"
---

## Two ways to call Rust from Ruby, one contract

The Omnizip suite uses two ways to put Rust behind the same Ruby API, and
both grew out of the same rule: **the engine takes the first pass, and the
pure-Ruby implementation is the contract.** If the extension is missing, too
old, or fails to parse, the caller falls back — without a rescue in user code
and without a different result.

**omnizip** rides a C ABI cdylib. The `omnizip-ffi` crate exports plain
`extern "C"` functions (`ozip_compress`, `ozip_arch_read_entry`,
`ozip_msi_extract`, …), and the gem binds them with stdlib **Fiddle** — or
the **ffi** gem where Fiddle is absent (JRuby and TruffleRuby ship it
bundled; set `OMNIZIP_BINDING=ffi|fiddle` to force a layer). Both binding
classes expose the identical surface, so callers never see which one loaded.
`Omnizip::Backends.archive_read_entry` returns `nil` on a missing library or
any Rust error, and the Ruby reader picks up from `|| entry.data`.

**cabriolet** and **excavate** ship **magnus** extensions. Each gem carries
a small `ext/` crate — `cabriolet_native`, `excavate_native` — built with
magnus 0.9 and rb-sys, bound to the `cabriolet` and `excavate-rs` crates.
Loading the extension reopens the gem's own module and defines
`Cabriolet::Native` / `Excavate::Native`:

```rust
#[magnus::init]
fn init(ruby: &Ruby) -> Result<(), Error> {
    let parent = ruby.define_module("Excavate")?;
    let module = parent.define_module("Native")?;
    module.define_module_function("detect", function!(detect, 1))?;
    module.define_module_function("extract", function!(extract, 2))?;
    module.define_module_function("extract_recursive", function!(extract_recursive, 2))?;
    Ok(())
}
```

Parsed cabinets, help headers and archive results come back as Ruby models
through the gem's existing bridge classes: `Cabriolet::NativeFormatBridge`
turns a native object into the same `Models::InstallShieldCabinet`,
`Models::HLPHeader` or `Models::CHMEntry` the pure-Ruby parser produces, with
the native handle attached for the extraction fast path. Callers never see
an engine-shaped object.

## Errors are the seam

Every Rust entry point maps its error to a Ruby `RuntimeError` via
`Error::new(ruby.exception_runtime_error(), err.to_string())`. The Ruby tiers
catch that and hand the operation to the pure-Ruby path — the `auto` tier
contract that an engine failure is never worse than pure Ruby.

The switches are explicit and tested:

- `CABRIOLET_PURE_RUBY=1`, `EXCAVATE_PURE_RUBY=1`, `OMNIZIP_NO_RUST=1` force
  the Ruby path before any engine call;
- `OMNIZIP_BACKEND=rust` forces the Rust path so genuine Rust errors surface
  as the gem's own error classes — `OMNIZIP_NO_RUST` still wins;
- `Cabriolet::Native.available?` probes
  `cabriolet/<major>.<minor>/cabriolet_native` first (the per-Ruby-ABI path
  in platform gems) and then the flat `cabriolet_native` name a source
  install builds.

Packaging keeps the seam boring: platform gems stage a compiled extension
per Ruby ABI, so `gem install` needs no compiler; a source install builds it
when a Rust toolchain exists, and the extconf falls back to a no-op Makefile
when none does. Either way the gem installs, and either way the Ruby path is
there.

## The FLAC bug that proved the gate

The seam work also exercises the codec crates harder — and this week that
paid off in `omnizip-flac` (#831). A residual's partition order in FLAC tells
the decoder how many Rice-coded partitions the frame's samples are split
into. The spec requires that partition count to divide the block size, so
each partition holds exactly `block_size >> partition_order` samples.

Two related bugs met in the same stream:

1. **The encoder could emit an illegal partition order for a tail block.**
   A stream of 3,307 frames with a 256-sample block size leaves a 235-sample
   partial block. The encoder's best-partition-order search used a ceiling
   division (`div_ceil`) and considered orders the spec does not allow for
   235 samples — an odd length no partition count above 1 divides.
2. **The decoder accepted it.** `decode_residual` used the same ceiling
   division, so invalid streams decoded without complaint, and a truncated
   frame could return a silently partial PCM buffer instead of an error.

The fix makes both sides exact: `best_partition_order` only considers orders
whose partition count divides `block_size` (falling back to order 0 for an
indivisible tail), `encode_residuals` and `decode_residual` reject
non-divisible partition orders and partitions no larger than the predictor
order, and the decoder distinguishes trailing padding from truncation — a
stream declaring more samples than it decoded is an error. New tests pin the
235-sample tail round trip, the divisor-only partition search, the rejection
paths, and the truncated-stream error.

It is the kind of bug the differential and conformance gates exist for:
found in a round trip, fixed at the encoding/decoding boundary, and pinned
so it cannot come back. The same week's benchmark numbers — and the rest of
the parity table — are in
[Calgary against the reference tools](/blog/2026-12-18-compression-benchmarks);
the routing story is in
[Full Rust parity](/blog/2026-12-18-full-rust-parity).

## Get it

- Codecs: crates.io at **0.21.127**
- Ruby gems: `omnizip` 0.4.25, `cabriolet` 0.3.9, `excavate` 1.1.9
- Product pages: [Omnizip](/ruby/omnizip), [Cabriolet](/ruby/cabriolet),
  [Excavate](/ruby/excavate), [omnizip-rs](/rust)
