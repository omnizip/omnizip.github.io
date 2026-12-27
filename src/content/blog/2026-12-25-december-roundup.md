---
title: "December roundup: reference-parity FLAC and Deflate64, streaming readers, and a Ruby tier that matches the engine"
date: 2026-12-25
excerpt: "What the 0.21.139–0.21.143 engine line and the Ruby 0.4.39–0.4.43 gems gained in two weeks: FLAC below libFLAC -5 on the Calgary set with 7× faster encoding and 1.8× faster decoding, Deflate64 within 0.1% of 7-Zip at L9, a byte-identical LZMA optimal-parser speedup, resumable raw-DEFLATE and bounded-memory streaming readers, a brotli truncation guard from the nightly fuzzer, and a pure-Ruby PPMd7 that emits exactly the engine's bytes."
stats:
  - value: "0.5031"
    label: "FLAC ratio on the Calgary stereo set — libFLAC -5: 0.5138 (−2.08%), -8: 0.5073 (−0.83%)"
  - value: "22.8 / 127.8 MiB/s"
    label: "FLAC encode / decode throughput (was 3.2 / 72.6 MiB/s; libFLAC -5 decodes at 126.2)"
  - value: "0.3013"
    label: "Deflate64 Calgary ratio at L6 and L9 — 7-Zip 26.00: 0.3040 at L6, 0.3011 at L9"
  - value: "byte for byte"
    label: "pure-Ruby PPMd7 output is identical to the Rust engine at every order from 1 to 16"
---

Two weeks of releases landed across the engine and every binding: Rust
`omnizip` 0.21.139 through 0.21.145, Ruby 0.4.39 through 0.4.47 (the `ruby`
gem plus precompiled platform gems), and PyPI/npm 0.21.145. This is the
roundup — what each release gained, with the numbers behind it.

## FLAC: below libFLAC -5, and fast

Issue #899 asked for FLAC within 1% of `flac -5`, encoding at 10+ MiB/s and
decoding at 100+ MiB/s. The result beats the targets on all three:

| | omnizip 0.21.143 | libFLAC -5 | libFLAC -8 |
|---|---|---|---|
| Calgary ratio | **0.5031** | 0.5138 | 0.5073 |
| encode | 22.8 MiB/s | — | — |
| decode | 127.8 MiB/s | 126.2 MiB/s | 111.1 MiB/s |

The ratio came from windowed LPC analysis: the unwindowed Toeplitz normal
equations are ill-conditioned on tonal audio, so the Levinson-Durbin
solution landed far from least squares. A deterministic smoothstep Tukey
window (only `+ - * /`, no libm, so output stays byte-identical across
platforms) dropped the Calgary ratio from 0.5223 to 0.5031 on its own.

The speed came from working on the right candidates: LPC orders ranked from
the Levinson error, candidates by a sampled residual proxy with only the top
four refined on full residuals, and the Rice partition order by an O(15·N)
partition-sum tree instead of a brute-force search. Encoding went from 3.2 to
22.8 MiB/s. A 64-bit-window bit reader with a fast Rice path, in-place residual
decoding and chunked LPC prediction took decoding from 72.6 to 127.8 MiB/s —
past libFLAC -5.

A spec bug fell out of the validation: right/side stereo streams (channel
assignment 9) had the side and right channels swapped in both encoder and
decoder, so `flac -t` rejected them. Fixed on both sides; `flac -d` now
decodes our output bit-identically, and the reference decoder is part of the
test suite. Details in [FLAC reaches libFLAC
parity](/blog/2026-12-24-codecs-reach-parity#flac-reaches-libflac-parity).

## Deflate64: matching 7-Zip 26.00

Deflate64 creation was 7.6–8.6% behind 7-Zip at L6/L9. Levels 4–9 now run a
BT4 match finder with a two-pass, block-local dynamic-programming parser,
sharing one BT4 walk across block boundaries so matches still reach into
earlier blocks; blocks are chosen adaptively by a DP over 4 KiB units
minimising estimated Huffman cost, with an integer Q16 log2 model so nothing
depends on floating point.

| level | omnizip 0.21.139 | omnizip 0.21.141 | 7-Zip 26.00 |
|---|---|---|---|
| L1 | 1,091,112 (0.3356) | 1,061,214 (0.3264) | 1,087,506 (0.3345) |
| L6 | 1,063,983 (0.3272) | 979,662 (0.3013) | 988,470 (0.3040) |
| L9 | 1,063,580 (0.3271) | 979,662 (0.3013) | 979,189 (0.3011) |

7-Zip extracts the multi-block streams byte-for-byte. Read the full write-up
in [Deflate64 reaches 7-Zip
parity](/blog/2026-12-24-codecs-reach-parity#deflate64-reaches-7-zip-parity).

## LZMA and xz: correct headers, faster parsing, streaming access

- **XZ dictionary property (0.21.139, #884).** The encoder and decoder now
  honour the LZMA2 dictionary-size property, so 32 MiB-dictionary streams
  round-trip and declare the right window to conformant decoders.
- **Optimal parser (0.21.139, #890).** Inlining the hot loop and skipping
  impossible walk steps cut instructions retired by 3.8% (cycles −7.1%) on
  the 16 MiB source-tree benchmark, with byte-identical output. See
  [XZ dictionary sizes
  honoured](/blog/2026-12-24-codecs-reach-parity#xz-dictionary-sizes-honoured).
- **Resumable raw-DEFLATE (#894).** `RawDeflateDecoder` is an incremental
  RFC 1951 state machine with cloneable snapshots at any input/output
  offset — the zran pattern for gzip random access — and output matches
  whole-stream inflate exactly across arbitrary chunk sizes.
- **Streaming readers (#895).** `TarStreamReader`, `ZipStreamReader`,
  `GzipStreamingDecoder` and `raw_deflate_reader` work over `Read`/`Seek`
  with bounded memory, so a consumer can read one entry out of a huge archive
  without loading it: TAR entry bodies stream through the reader, ZIP seeks
  the central directory (ZIP64 included), gzip handles multi-member streams
  with CRC32/ISIZE verification.

## Robustness: a fuzz find and two reader fixes, closed

The nightly fuzzer's brotli target reported a timeout rather than a crash: an
11-byte artifact declared a 45,057-byte Huffman metablock, and once the
bitstream ran out, zero-filled reads kept decoding zero-length dictionary
transforms forever. 0.21.143 rejects consumed bits past the input in the
metablock header and both command loops, and the exact artifact is pinned as a
regression test. [Brotli truncation
guard](/blog/2026-12-24-codecs-reach-parity#a-brotli-truncation-guard-from-the-nightly-fuzzer).

Two reader defects reported by the tebako `tfs` backend migration are fixed
in 0.21.144: ZIP64 entries whose local header carries the `0xFFFFFFFF`
placeholder sizes now take their length from the central directory (both
`ZipReader` and `ZipStreamReader`), and pax extended-header values drop the
`key=` prefix — `path=…` is the entry name again and `linkpath=…` the symlink
target — in both TAR readers. Each fix carries a hand-built fixture as a
regression test (#913, #914). The pure-Ruby TAR reader also learned to
consume pax extended headers and GNU long names the same way the Rust reader
does (#231).

## The Ruby tier: the same bytes, with or without the engine

The gem's pure-Ruby codecs are the portable fallback; the Rust engine is the
fast path whenever a platform gem is installed. Two things changed in 0.4.43
that matter for anyone content-addressing compressed output:

- **PPMd7 is a port of the engine's model, not a toy.** The Ruby PPMd7
  context tree, arithmetic coder and `PPMD\0` container now mirror the Rust
  implementation exactly: for text, binary, all-256-value and repetitive
  inputs at every order from 1 to 16, the Ruby tier produces the same
  container as the engine, decodes the engine's streams, and the engine
  decodes its. The same input gives the same hash whichever tier ran.
- **The engine ships everywhere.** Platform gems carry the precompiled binary
  for eleven targets — Linux glibc and musl on x86_64/aarch64/arm, macOS
  arm64/x86_64, Windows ucrt x64/arm64 and mingw32 — with native bundles for
  Ruby 3.2 through 4.1 on every non-Windows gem (the Windows gems carry 3.2
  through 4.0; 4.1 is withheld there until magnus handles the 64-bit
  `rb_len_t` ABI).
- **Ruby 4.1.0 final (0.4.45).** Ruby 4.1.0 shipped on 2026-12-25 and two
  traps surfaced the same day, both fixed in 0.4.45. First: a release Ruby
  compiles no native ABI gate, so a bundle cross-built from the dock image's
  4.1.0-preview1 (ABI 5) loads silently on 4.1.0 final and then aborts. The
  `4.1/` bundles are now built on the rake-compiler-dock 1.13.0.rc2 base,
  whose 4.1.0-preview2 cross rubies share 4.1.0 final's ABI 8. Second:
  `lutaml` 0.12.44 and 0.12.47 shipped exactly such preview1-built 4.1
  gems (segfault in `register_plan`), so `lutaml` is floored at 0.12.48 —
  the first release built without the preview1 Ruby 4.1 platform leg. The
  shipped-artifact audit now includes Ruby 4.1 legs and asserts the native
  engines only for the ABIs the installed gem actually ships.

## Where the numbers live

The [benchmarks page](/benchmarks) holds the all-codec Calgary comparison
against the reference CLIs, kept in step with each release — the full
write-up is in
[Benchmarks: every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks).
The gaps it still shows are tracked as work rather than accepted: PPMd7 ratio
and decode speed versus 7-Zip (#897), a standard ZPAQ wire format (#900), GLZA
encoder throughput (#901), and a warm-start LZMA match finder for dedup groups
(#902).

## Minimal dependencies: a feature pulls only what it calls

`omnizip = { default-features = false, features = ["lzma"] }` resolved 30
crates — 13 of them never called by the lzma module. 0.21.145 gates every
dependency behind the feature that uses it (`omnizip-rs#917`): `flate2` is
optional behind `nested`, and the container-crypto stack splits into
`crypto` (the sha2 base the xz container needs), `crypto-sha1`,
`crypto-aes` and `crypto-md5`, pulled in by the containers that call them.
An lzma-only build now resolves sixteen crates: the crate, `thiserror` and
the sha2 chain. The default feature set is unchanged, and the prebuilt
bindings ship every feature as before.

## Ruby 4.1.0 final on the stable dock

rake-compiler-dock v1.13.0 shipped with Ruby 4.1.0 final cross rubies, so
0.4.46's platform gems are cross-built on the official 1.13.0 image instead
of the rc2 rebuild — still ABI 8 throughout, Windows 4.1 withheld until
magnus handles the 64-bit `rb_len_t`. 0.4.47 carries the 0.21.145 engine.

## Releases

- `omnizip` 0.21.145 on crates.io; `omnizip-ffi-v0.21.145` carries the
  platform cdylib tarballs.
- Ruby gem 0.4.47 — ruby plus 11 precompiled platform gems on the 0.21.145
  engine, with working Ruby 4.1 native bundles on non-Windows targets
  (0.4.46 moved the 4.1 bundles to the stable rake-compiler-dock 1.13.0
  image).
- `omnizip` 0.21.145 on PyPI (15 abi3 wheels) and npm.
