---
title: "Brotli large-window q11 block-type fix: 0.21.158"
date: 2026-12-31
excerpt: "A 32 MiB q11 window-26 encode produced a chunk with 255 command block types, and the explicit switch code for type 254 (256) wrapped to 0 when stored as a u8. Engine 0.21.158 widens the block-type switch codes to u16; the previously invalid stream now decodes byte-identically with both our decoder and reference brotli 1.2.1."
stats:
  - value: "0.21.158"
    label: "Rust crate — Brotli block-type switch code fix"
  - value: "6,836,149 B"
    label: "Fixed python-00 group stream (33,622,491 B input) round-trips through reference brotli 1.2.1"
  - value: "256 → 257"
    label: "Explicit block-type switch codes (type + 2) now fit in u16 instead of wrapping at 256"
  - value: "0.4.59"
    label: "Ruby gem with the 0.21.158 engine; PyPI and npm at 0.21.158"
---

A Brotli stream produced by the q11 large-window (WBITS 26) encoder could
be rejected by decoders when a 16 MiB chunk contained close to the
format's maximum of 256 command block types. Engine 0.21.158 fixes the
overflow in the block-switch metadata encoder. The Ruby gem, PyPI and
npm ship the same engine.

## What went wrong

Brotli's block-switch metadata can declare up to 256 block types for
each category (literals, commands, distances). A block-type switch is
encoded with one of three meanings: code `0` selects the second-last
type, code `1` selects the last type plus one, and code `type + 2`
selects a type explicitly. The switch alphabet therefore has
`2 + nbltypes` symbols, reaching 258 with 256 block types.

In `write_block_switch_header`, the coded symbol for each switch was
stored in a `Vec<u8>` and later used to emit the switch from the
block-type Huffman code. On the 33,622,491-byte `python-00` group input
at quality 11 with a 26-bit window:

- The first 16 MiB chunk had 57 command block types, so every switch
  code stayed below 256.
- The second 16 MiB chunk used 255 command block types. Type 254 is
  assigned a switch code of `254 + 2 = 256`, which wrapped to `0` when
  stored in the `u8` vector.
- The decoder read that wrapped `0` as "second-last type" instead of
  the intended explicit type 254, desynchronised near the end of the
  chunk, and reported `metablock overran mlen`. Reference
  `brotli -d --large_window=26` rejected the same stream as corrupt.

Because type IDs are assigned in first-occurrence order, type 254
appeared only late in the chunk, so the invalid stream looked valid
until the final metablocks. Ordinary small-window encodes and chunks
that stay well below 255 block types were unaffected.

## The fix

The per-category switch code vectors (`lit_type_codes`,
`cmd_type_codes`, `dist_type_codes`) and `write_block_switch_header` now
use `u16`, which holds explicit codes up to the format maximum of 257
([#963](https://github.com/omnizip/omnizip-rs/pull/963), fixes
[#959](https://github.com/omnizip/omnizip-rs/issues/959)). A unit test
covers codes 256 and 257 directly, and the 18-file Calgary corpus still
round-trips with deterministic output.

Measured on the failing input:

- The pre-fix encoder emitted 6,836,148 bytes that both decoders
  rejected.
- The fixed encoder emits 6,836,149 bytes at q11 / window 26.
- Our decoder and reference `brotli 1.2.1 -d --large_window=26` both
  decode that stream to the original 33,622,491 bytes byte-identically.

## How to get it

1. Rust: `cargo add omnizip@0.21.158`.
2. Python: `pip install omnizip==0.21.158` (15 wheels published on PyPI).
3. JavaScript: `npm install omnizip@0.21.158`.
4. Ruby: `gem install omnizip -v 0.4.59` — platform gems carry the
   `0.21.158` cdylib and native extensions.
5. Source: [PR #963](https://github.com/omnizip/omnizip-rs/pull/963);
   the engine release is
   [v0.21.158](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.158).
