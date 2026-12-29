---
title: "December roundup: reference parity, streaming readers, and a Ruby tier that matches the engine"
date: 2026-12-25
excerpt: "What the 0.21.139–0.21.145 engine line and the Ruby 0.4.39–0.4.47 gems gained in two weeks: FLAC below libFLAC -5 with 7× faster encoding, Deflate64 matching 7-Zip, resumable and streaming readers, a Ruby 4.1 release-day rescue, and a pure-Ruby PPMd7 that emits exactly the engine's bytes."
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

Two weeks of releases across the engine and every binding: Rust `omnizip`
0.21.139 through 0.21.145, Ruby 0.4.39 through 0.4.47 (the `ruby` gem plus
precompiled platform gems), and PyPI/npm 0.21.145. Here is what each
release gained and where to read the details.

## Highlights

- **FLAC beats libFLAC -5 on ratio and decodes faster** — 0.5031 on the
  Calgary set with 22.8 / 127.8 MiB/s encode/decode.
- **Deflate64 creation matches 7-Zip 26.00** — 0.3013 at L6 and L9; 7-Zip
  extracts the streams byte-for-byte.
- **New resumable and streaming readers** — `RawDeflateDecoder` snapshots
  and `Read`/`Seek` readers for TAR, ZIP, gzip and raw DEFLATE.
- **XZ honours its declared dictionary size**, and 32 MiB-dictionary
  streams round-trip.
- **A Brotli truncation guard** from the nightly fuzzer.
- **Ruby 4.1.0 final support** rescued on release day; PPMd7 in pure Ruby
  now emits the engine's exact bytes.
- **Minimal dependencies** — an lzma-only build resolves 16 crates, not 30.

## FLAC: below libFLAC -5, and fast

[Issue #899](https://github.com/omnizip/omnizip-rs/issues/899) asked for
FLAC within 1% of `flac -5`, encoding at 10+ MiB/s and decoding at 100+
MiB/s. All three targets fell:

| | omnizip 0.21.143 | libFLAC -5 | libFLAC -8 |
|---|---|---|---|
| Calgary ratio | **0.5031** | 0.5138 | 0.5073 |
| encode | 22.8 MiB/s | — | — |
| decode | 127.8 MiB/s | 126.2 MiB/s | 111.1 MiB/s |

The ratio came from windowed LPC analysis (a deterministic taper with no
libm, so output stays byte-identical across platforms); the speed from
scoring the right candidates and a 64-bit-window Rice decoder. A spec bug
surfaced in validation — right/side stereo streams had the channels swapped,
so `flac -t` rejected them — is fixed on both encoder and decoder, and
`flac -d` now reproduces our output bit-for-bit. Full write-up:
[FLAC reaches libFLAC parity](/blog/2026-12-24-codecs-reach-parity#flac-reaches-libflac-parity).

## Deflate64: matching 7-Zip 26.00

Deflate64 creation was 7.6–8.6% behind 7-Zip at L6/L9. Levels 4–9 now run a
BT4 match finder with a dynamic-programming parser and an integer log2
price model — no floating point, byte-identical output everywhere.

| level | omnizip 0.21.139 | omnizip 0.21.141 | 7-Zip 26.00 |
|---|---|---|---|
| L1 | 1,091,112 (0.3356) | 1,061,214 (0.3264) | 1,087,506 (0.3345) |
| L6 | 1,063,983 (0.3272) | 979,662 (0.3013) | 988,470 (0.3040) |
| L9 | 1,063,580 (0.3271) | 979,662 (0.3013) | 979,189 (0.3011) |

Read the full write-up in
[Deflate64 reaches 7-Zip parity](/blog/2026-12-24-codecs-reach-parity#deflate64-reaches-7-zip-parity).

## LZMA and xz: correct headers, faster parsing, streaming access

- **XZ dictionary property (0.21.139, [#884](https://github.com/omnizip/omnizip-rs/issues/884)).**
  Encoder and decoder now honour the LZMA2 dictionary-size property, so
  32 MiB-dictionary streams round-trip and declare the right window to
  conformant decoders.
- **Optimal parser (0.21.139, [#890](https://github.com/omnizip/omnizip-rs/issues/890)).**
  Hot paths inlined and a useless walk step removed: 3.8% fewer
  instructions, 7.1% fewer cycles, byte-identical output.
- **Resumable raw-DEFLATE ([#894](https://github.com/omnizip/omnizip-rs/issues/894)).**
  `RawDeflateDecoder` checkpoints at any input/output offset — the zran
  pattern for gzip random access.
- **Streaming readers ([#895](https://github.com/omnizip/omnizip-rs/issues/895)).**
  `TarStreamReader`, `ZipStreamReader`, `GzipStreamingDecoder` and
  `raw_deflate_reader` work over `Read`/`Seek` with bounded memory.

## Robustness: a fuzz find and two reader fixes

The nightly brotli fuzz target reported a timeout, not a crash: an 11-byte
input declared a 45 KiB metablock and zero-filled reads kept decoding empty
dictionary transforms forever. 0.21.143 rejects consumed bits past the
input, with the artifact pinned as a regression test.

Two defects from the tebako `tfs` migration are fixed in 0.21.144: ZIP64
local-header placeholder sizes now take their length from the central
directory ([#913](https://github.com/omnizip/omnizip-rs/issues/913)), and
pax extended-header values drop the `key=` prefix in both TAR readers
([#914](https://github.com/omnizip/omnizip-rs/issues/914)). The pure-Ruby
TAR reader matches ([#231](https://github.com/omnizip/omnizip/issues/231)).

## The Ruby tier: the same bytes, with or without the engine

- **PPMd7 in pure Ruby is a port of the engine's model.** For text, binary
  and repetitive inputs at every order from 1 to 16, the Ruby tier produces
  the same container as the engine, decodes the engine's streams, and the
  engine decodes its. The same input gives the same hash whichever tier ran.
- **The engine ships everywhere.** Platform gems carry the precompiled
  binary for eleven targets with native bundles for Ruby 3.2 through 4.1
  (4.1 on non-Windows gems; the Windows gems carry 3.2 through 4.0 until
  magnus handles the 64-bit `rb_len_t` ABI).
- **Ruby 4.1.0 final, release-day rescue (0.4.45).** A release Ruby compiles
  no native ABI gate, so a bundle cross-built from a 4.1.0-preview1 image
  loads silently on 4.1.0 final and then aborts. The 4.1 bundles now come
  from the rake-compiler-dock preview2 cross rubies (same ABI 8 as final),
  and `lutaml` is floored at 0.12.48, the first release without a
  preview1-built 4.1 leg. 0.4.46 moves the 4.1 bundles to the stable
  rake-compiler-dock 1.13.0 image; 0.4.47 carries the 0.21.145 engine.

## Minimal dependencies

`omnizip = { default-features = false, features = ["lzma"] }` used to
resolve 30 crates — 13 of them never called by the lzma module. 0.21.145
gates every dependency behind the feature that uses it
([#917](https://github.com/omnizip/omnizip-rs/issues/917)): `flate2` is
optional behind `nested`, and the crypto stack splits into `crypto` (the
sha2 base xz needs), `crypto-sha1`, `crypto-aes` and `crypto-md5`. An
lzma-only build now resolves sixteen crates: the crate, `thiserror` and the
sha2 chain. The default feature set is unchanged.

## How to get it

- `cargo add omnizip` — **0.21.145** carries the whole line
  ([crates.io](https://crates.io/crates/omnizip)) ·
  [release assets](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.145).
- `gem install omnizip` — **0.4.47** (ruby plus 11 precompiled platform
  gems on the 0.21.145 engine).
- `pip install omnizip` · `npm install omnizip` — **0.21.145**.
- Benchmarks: [omnizip.org/benchmarks](/benchmarks) ·
  [every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks)
- The five codec write-ups: [Deflate64, FLAC, XZ and Brotli: parity with the
  reference tools](/blog/2026-12-24-codecs-reach-parity)
