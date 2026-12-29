---
title: "Deflate64, FLAC, XZ and Brotli: parity with the reference tools"
date: 2026-12-24
excerpt: "The 0.21.139–0.21.143 engine line closes the last codec gaps against the reference tools: Deflate64 creation matches 7-Zip 26.00 on the Calgary corpus, FLAC lands below libFLAC -5 with 7× faster encoding, XZ honours the dictionary size it declares, and a nightly fuzz artifact stops the brotli decoder spinning. Plus the resumable and streaming reader APIs that shipped alongside."
stats:
  - value: "0.21.139–143"
    label: "Rust crate span — five releases, four codec milestones, one reader API line"
  - value: "0.3013"
    label: "Deflate64 Calgary ratio at L6/L9 (7zz L6: 0.3040, L9: 0.3011)"
  - value: "0.5031"
    label: "FLAC Calgary ratio — libFLAC -5: 0.5138 (−2.08%), -8: 0.5073 (−0.83%)"
  - value: "32 MiB"
    label: "XZ dictionary sizes that now round-trip instead of failing past a 16 MiB window"
---

Five Rust crate releases — 0.21.139 through 0.21.143 — landed the last four
codec fixes of the December line, and every binding carries the same
engine. The common thread is parity with the reference tools: where Omnizip
was behind, it now matches or beats them; where it was ahead, a fuzzer found
the one place it was not.

## What's new

- **Deflate64 creation matches 7-Zip.** Levels 4–9 now use a stronger
  parser; Calgary output is 0.89% smaller than 7-Zip at L6 and 0.05% larger
  at L9, and 7-Zip extracts the result byte-for-byte.
- **FLAC beats libFLAC -5 on ratio, 1.8× faster to decode.** Windowed LPC
  analysis takes the Calgary ratio to 0.5031 and a faster Rice decoder takes
  decode throughput to 127.8 MiB/s.
- **XZ streams declare the dictionary size they actually use.** 32 MiB
  dictionaries round-trip instead of failing past a 16 MiB window.
- **Brotli decoders reject truncated streams** instead of spinning forever
  on a crafted 11-byte input.
- **New resumable and streaming readers** — `RawDeflateDecoder` checkpoints
  and `Read`/`Seek` readers for TAR, ZIP, gzip and raw DEFLATE.

## Deflate64 reaches 7-Zip parity

Deflate64 is Microsoft's extension of DEFLATE — a 64 KiB window instead of
32 KiB, ZIP method 9. Creating those streams was the last place Omnizip's
DEFLATE family sat behind a reference tool: 7.6–8.6% behind 7-Zip at L6/L9.
As of 0.21.141 it does not. On the 3,251,493-byte concatenated Calgary
corpus:

| level | omnizip 0.21.139 | omnizip 0.21.141 | 7-Zip 26.00 |
|---|---|---|---|
| L1 | 1,091,112 (0.3356) | 1,061,214 (0.3264) | 1,087,506 (0.3345) |
| L6 | 1,063,983 (0.3272) | 979,662 (0.3013) | 988,470 (0.3040) |
| L9 | 1,063,580 (0.3271) | 979,662 (0.3013) | 979,189 (0.3011) |

The gain came from parse quality, not a cheaper representation: levels 4–9
run a binary-tree (BT4) match finder with a dynamic-programming parser,
using an integer log2 price model so nothing depends on floating point —
which keeps the output byte-identical across platforms. Levels remain
non-increasing (L0 0.3313, L1–3 0.3264, L4–9 0.3013).

## Resumable raw-DEFLATE decoding

For anyone building random-access readers: `RawDeflateDecoder` is an
incremental RFC 1951 state machine with cloneable `RawDeflateSnapshot`
checkpoints taken at any input or output offset — bit position, pending
match and history window included. `from_snapshot` resumes exactly there.
Its output matches whole-stream decompression byte-for-byte across arbitrary
chunk sizes.

```rust
use omnizip::deflate::RawDeflateDecoder;

let mut dec = RawDeflateDecoder::new();
let mut out = vec![0u8; 64 * 1024];
let progress = dec.decode(&compressed[..], &mut out)?;
let snapshot = dec.snapshot();           // resumable checkpoint
// later: RawDeflateDecoder::from_snapshot(&snapshot)
```

## Streaming readers over Read and Read+Seek

Bounded-memory entry points let a consumer mount an archive lazily without
loading it:

- `RawDeflateStreamingDecoder` and `raw_deflate_reader()` — incremental raw
  DEFLATE with a `std::io::Read` adapter.
- `GzipStreamingDecoder` and `gzip_reader()` — multi-member gzip with header
  fields and CRC32/ISIZE verification.
- `TarStreamReader<R: Read>` — `next_entry()` yields metadata while the
  reader streams the current entry body; GNU long names and pax records
  handled.
- `ZipStreamReader<R: Read + Seek>` — parses the central directory (ZIP64
  included) by seeking and returns per-entry stream readers for STORE and
  DEFLATE entries, with the CRC verified at EOF.

## FLAC reaches libFLAC parity

[Issue #899](https://github.com/omnizip/omnizip-rs/issues/899) asked for
FLAC within 1% of `flac -5`, encoding at 10+ MiB/s and decoding at 100+
MiB/s. Omnizip 0.21.142 beats all three targets.

| metric | before | after | libFLAC |
|---|---:|---:|---:|
| ratio vs `flac -5` | 0.5223 | **0.5031 (−2.08%)** | 0.5138 |
| ratio vs `flac -8` | 0.5223 | **0.5031 (−0.83%)** | 0.5073 |
| encode throughput | 3.2 MiB/s | **22.8 MiB/s** | 74.1 / 34.9 |
| decode throughput | 72.6 MiB/s | **127.8 MiB/s** | 126.2 / 111.1 |

The ratio came from windowed LPC analysis: a deterministic smoothstep
Tukey(0.5) taper (only `+ - * /`, no libm, so output stays byte-identical
across platforms) before autocorrelation. The speed came from working on the
right candidates — LPC orders ranked by prediction energy, candidates by a
sampled residual proxy with only the top four refined, partition order from
an O(15·N) partition-sum tree — plus a 64-bit-window Rice decoder.

Validation against the reference decoder also turned up a spec bug:
right/side stereo streams (channel assignment 9) had the channels swapped in
both encoder and decoder, so `flac -t` rejected them. With the layout fixed,
`flac -t` accepts the output and `flac -d` reproduces the source PCM
bit-for-bit. Regression tests pin the ratio, a 10 MiB/s encode and 100 MiB/s
decode budget, and all three stereo layouts.

## XZ dictionary sizes honoured

Two defects, one cause — the LZMA2 dictionary-size property byte was not
wired through ([#884](https://github.com/omnizip/omnizip-rs/issues/884)):

- the **encoder** always wrote dictionary code 40 (4 GiB − 1) in the block
  header, whatever `dict_size` it had been given;
- the **decoder** validated the property byte and then discarded it,
  hard-wiring a 16 MiB window — so a stream compressed with a 32 MiB
  dictionary failed as soon as a match reached past 16 MiB.

Both sides now use the shared helpers `lzma2_dict_size_from_prop` and
`lzma2_dict_size_to_prop`: the encoder declares the real dictionary size,
the decoder passes the declared window through. A 32 MiB-dictionary stream
round-trips and declares the right window to any conformant decoder — and
Omnizip reads streams produced elsewhere at the dictionary size their
authors chose.

Alongside it ([#890](https://github.com/omnizip/omnizip-rs/issues/890)),
the optimal parser's hot paths were inlined and a pointless tree-walk step
removed: identical output, 3.8% fewer instructions retired and 7.1% fewer
cycles on a 16 MiB source-tree benchmark.

## A Brotli truncation guard from the nightly fuzzer

The nightly `brotli_decode_no_panic` run reported a timeout rather than a
crash: an 11-byte input declared a 45,057-byte Huffman metablock, and once
the bitstream ran out, zero-filled reads kept decoding empty
`dictionary_lookup` transforms forever. 0.21.143 rejects consumed bits past
the input in the metablock header and both command loops, and pins the exact
artifact (`mlen = 45057`) as a regression test that would hang if the guard
were removed. Valid streams are unaffected.

## Two reader fixes from the tebako migration

Reported by the tebako backend migration and fixed in 0.21.144: ZIP64
entries whose local header carries the `0xFFFFFFFF` placeholder sizes now
take their length from the central directory ([#913](https://github.com/omnizip/omnizip-rs/issues/913)),
and pax extended-header values drop the `key=` prefix — `path=…` is the
entry name again and `linkpath=…` the symlink target — in both TAR readers
([#914](https://github.com/omnizip/omnizip-rs/issues/914)). The pure-Ruby
TAR reader now consumes pax extended headers and GNU long names the same way
the Rust reader does ([#231](https://github.com/omnizip/omnizip/issues/231)).

## How to get it

- `cargo add omnizip` — everything above ships in **0.21.143 and later**
  ([crates.io](https://crates.io/crates/omnizip)); the cdylib assets are on
  the [omnizip-ffi-v0.21.143 release](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.143).
- `gem install omnizip` — Ruby 0.4.41 and later carry the 0.21.143 engine.
- `pip install omnizip` · `npm install omnizip` — 0.21.143 and later.
- Benchmark context: [every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks) ·
  [omnizip.org/benchmarks](/benchmarks)
- The two-week view: [December roundup](/blog/2026-12-25-december-roundup)
