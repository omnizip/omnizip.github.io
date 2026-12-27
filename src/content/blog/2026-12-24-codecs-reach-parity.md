---
title: "Omnizip codecs reach parity: Deflate64 against 7-Zip, FLAC against libFLAC, XZ dictionaries, and a Brotli fuzz fix"
date: 2026-12-24
excerpt: "The 0.21.139–0.21.143 engine line, in one place: Deflate64 creation reaches 7-Zip 26.00 on the Calgary corpus, FLAC lands below libFLAC -5 with 7× faster encoding, XZ finally honours the dictionary size it declares, and a nightly fuzz artifact stops the brotli decoder spinning. Plus the resumable and streaming reader APIs that shipped alongside."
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

Four codec notes landed on the same day, and they belong together: they are
the same working session viewed from four angles. Between them the Rust crate
moved from 0.21.139 to 0.21.143, and every binding — the Ruby gem from 0.4.39,
PyPI and npm from 0.21.143 — carries the same engine. The through-line is
parity with the reference tools: where Omnizip was behind, it now matches or
beats them; where it was already ahead on correctness, a fuzzer found the one
place it was not.

This post folds those four notes into one, in release order.

## Deflate64 reaches 7-Zip parity

Deflate64 is Microsoft's extension of DEFLATE: a 64 KiB window instead of
32 KiB, used by ZIP method 9. Creating those streams was the last place
Omnizip's DEFLATE family sat behind a reference tool — 7.6–8.6% behind 7-Zip
at levels 6 and 9. As of 0.21.141 it does not.

On the 3,251,493-byte concatenated Calgary corpus:

| level | omnizip 0.21.139 | omnizip 0.21.141 | 7-Zip 26.00 |
|---|---|---|---|
| L1 | 1,091,112 (0.3356) | 1,061,214 (0.3264) | 1,087,506 (0.3345) |
| L6 | 1,063,983 (0.3272) | 979,662 (0.3013) | 988,470 (0.3040) |
| L9 | 1,063,580 (0.3271) | 979,662 (0.3013) | 979,189 (0.3011) |

At L6 Omnizip is now 0.89% smaller than 7-Zip; at L9 it is 0.05% larger.
Levels remain non-increasing across the board (L0 0.3313, L1–3 0.3264,
L4–9 0.3013), which is the property that makes a level mean something.

### The parser behind the numbers

The gain came from parse quality, not from a cheaper representation. Levels
4–9 now run a BT4 match finder with a two-pass, block-local
dynamic-programming parser, sharing one BT4 walk across block boundaries so
matches still reach into earlier blocks instead of stopping at the seam.
Blocks themselves are chosen adaptively by a DP over 4 KiB byte units that
minimises estimated per-block Huffman cost plus header cost.

Every decision in that search uses an integer Q16 log2 model — no floating
point anywhere in the parse. That is not an aesthetic preference: it is what
keeps the encoder's output byte-identical across platforms, which is the
property content-addressed storage depends on. The wire writer emits
multiple dynamic Deflate64 blocks, and 7-Zip extracts the result
byte-for-byte.

## Resumable raw-DEFLATE decoding

Shipped in the same release, and just as load-bearing for anyone building
random-access readers: `RawDeflateDecoder` is an incremental RFC 1951 state
machine with transactional symbol and header parsing, a 32 KiB history ring,
and cloneable `RawDeflateSnapshot` checkpoints taken at any input or output
offset — bit position, pending match and history window included.
`from_snapshot` resumes from the exact checkpoint.

That is the zran pattern for gzip random access, and the acceptance test is
the one that matters: output matches whole-stream `inflate` byte-for-byte
across arbitrary input and output chunk sizes.

## Streaming readers over Read and Read+Seek

The third piece of 0.21.141 is a set of bounded-memory entry points, so a
consumer can mount an archive lazily without loading it:

- `RawDeflateStreamingDecoder` and `raw_deflate_reader()` — incremental
  raw-DEFLATE with `write`/`finish` plus a `std::io::Read` adapter.
- `GzipStreamingDecoder` and `gzip_reader()` — multi-member gzip with the
  optional header fields and CRC32/ISIZE verification.
- `TarStreamReader<R: Read>` — `next_entry()` yields metadata while the
  reader's `Read` impl streams the current entry body; unread bodies and
  padding are skipped on advance, with GNU long names/links and pax records
  handled.
- `ZipStreamReader<R: Read + Seek>` — parses the central directory,
  ZIP64 included, by seeking, and returns per-entry incremental
  `ZipEntryStream` readers for STORE and DEFLATE entries with the CRC
  verified at EOF. Other methods and encrypted entries fall back through
  `read_entry()`.

One release note worth keeping: 0.21.140 shipped these features and
0.21.141 fixed a trimmed-feature build regression by moving
`RawDeflateStreamingDecoder` under `libdeflate`, so the wasm feature set
compiles without the `deflate` feature. `omnizip-ffi-v0.21.141` tagged the
cdylib line, with the complete platform tarball set following in
`omnizip-ffi-v0.21.143` and every later release.

## FLAC reaches libFLAC parity

Issue #899 asked for FLAC within 1% of `flac -5`, encoding at 10+ MiB/s and
decoding at 100+ MiB/s. Omnizip 0.21.142 beats all three targets, and the
interesting part is where the ratio was hiding.

### LPC analysis needed a window

The gap was not in Rice coding or block selection — it was in the
Levinson-Durbin coefficients. Autocorrelation was computed over the raw
block, so the Toeplitz normal equations were ill-conditioned on tonal audio:
a sinusoid admits many near-exact predictors, and tiny boundary differences
moved the solution far from the least-squares optimum, costing roughly 2–4%
in residual bits.

LPC analysis now applies a deterministic smoothstep Tukey(0.5) taper before
autocorrelation. The taper uses only `+ - * /` — no libm transcendentals — so
the coefficients stay byte-identical across platforms. On the Calgary stereo
stream the ratio dropped from 0.5223 to 0.5031, which is better than both
`flac -5` (0.5138) and `flac -8` (0.5073).

### Right/side streams are now spec-exact

Validation against the reference decoder turned up a spec bug. FLAC channel
assignment 9 — right/side — stores channel 0 as side, with the extra bit, and
channel 1 as right. Both the encoder and the decoder had the two channels
reversed, so reference `flac -t` rejected our right/side streams. With the
layout fixed, `flac -t` accepts the output and `flac -d` reproduces the
source PCM bit-for-bit. A `reconstruct_stereo` unit test now locks all three
stereo layouts.

### Encoder and decoder throughput

The speed came from working on the right candidates rather than from
micro-optimising the wrong ones:

- **Encoder, 3.2 → 22.8 MiB/s.** LPC orders are scored from Levinson
  prediction energy plus header cost (top 3); candidates are ranked by a
  sampled residual proxy plus header bits; only the top 4 are refined with
  full residuals and exact cost. `best_partition_order` computes every
  partition order from one O(15·N) partition-sum tree, residual prediction is
  chunked and unrolled, and Rice unary plus remainder bits commit in one
  `BitWriter` call.
- **Decoder, 72.6 → 127.8 MiB/s.** The bit reader uses a 64-bit window with a
  fast Rice-symbol path — one `leading_zeros` plus shifts — residuals decode
  in place, LPC prediction is chunked and unrolled, and stereo interleaving
  writes through slices.

| metric | before (#899 baseline) | after | libFLAC |
|---|---:|---:|---:|
| ratio vs `flac -5` | 0.5223 | **0.5031 (−2.08%)** | 0.5138 |
| ratio vs `flac -8` | 0.5223 | **0.5031 (−0.83%)** | 0.5073 |
| encode throughput | 3.2 MiB/s | **22.8 MiB/s** | 74.1 / 34.9 |
| decode throughput | 72.6 MiB/s | **127.8 MiB/s** | 126.2 / 111.1 |

Encoding is still behind libFLAC at both reference settings (74.1 MiB/s at
`-5`, 34.9 at `-8`); decoding at 127.8 MiB/s is now faster than either.

Regression guards pin all of it: the ratio and determinism contract, stream
validity through reference `flac -t` (skipping when the CLI is absent), a
release-mode throughput budget of at least 10 MiB/s encode and 100 MiB/s
decode, partition-tree equivalence against the naive reference, and the three
stereo layouts. The determinism recording for `flac/binary_short` was
refreshed for the intentional encoder-output change; every other recorded
codec hash is unchanged.

## XZ dictionary sizes honoured

Two defects, one cause: the LZMA2 dictionary-size property byte was not wired
through.

- The XZ **encoder** always wrote dictionary code 40 (4 GiB − 1) in the block
  header, regardless of the `dict_size` it had been given.
- The XZ **decoder** validated the property byte and then discarded it,
  hard-wiring a 16 MiB window — so a stream legitimately compressed with a
  32 MiB dictionary failed to decode as soon as a match reached past 16 MiB.

Both sides now use shared helpers in `omnizip::lzma::lzma2`,
`lzma2_dict_size_from_prop` and `lzma2_dict_size_to_prop`: the encoder
declares the real dictionary size, the decoder passes the declared window to
`decode_lzma2_stream_with_dict`, and the 7z LZMA2 decoder and the FFI property
helpers share the same mapping. Recorded LZMA determinism hashes were
refreshed for the corrected block headers.

The practical consequence is that a 32 MiB-dictionary stream now round-trips
and declares the right window to any conformant decoder — and Omnizip can read
streams produced elsewhere at the dictionary size their authors chose.

### A faster optimal parser, byte for byte

Riding along in 0.21.139 (#890): the hot price and state helpers —
`rc_bit_*_price`, `BitModel`, `LzmaState`, `LengthEncoder::price`,
`get_*_price` and `memcmplen` — are inlined, and `Bt4MatchFinder::skip_walk`
follows the reference `bt_skip_func` shape with one byte check followed by
word-at-a-time extension.

Measured on a 16 MiB source-tree corpus at the LimniFS max-ratio
configuration (`use_optimal_parser`, nice 64, lc 4, pb 0, greedy 64, skip
stride 2, dict 32 MiB): identical output checksum, instructions retired
45.70e9 → 43.96e9 (−3.8%), cycles 42.62e9 → 39.61e9 (−7.1%).

Model-preserving parallel blocks remain impossible in standard `.xz`, and it
is worth saying why: every XZ block's first LZMA2 chunk must reset state,
models and dictionary, and model-carrying chunks are inherently sequential.
Exact support would need a container or stream variant with matching decoder
support.

## A Brotli truncation guard from the nightly fuzzer

The nightly `brotli_decode_no_panic` run reported a timeout rather than a
panic, which is its own kind of bug report. An 11-byte artifact — `00 00 0b 00
54 7a 52 0c 12 2c 2c` — passes the frame header and declares a Huffman-coded
metablock with `mlen = 45057`.

Once the bitstream is exhausted, the decoder's `BitReader` returns zero bits
by design, so truncated headers can still be parsed leniently. On this input
those phantom zeros decode as valid command symbols whose copy is a
static-dictionary transform. `dictionary_lookup` legitimately returns `Some`
for an empty transform result when `distance_code > 120`, so the command loop
made no output progress and re-entered `dictionary_lookup` forever, until
libFuzzer's 10-second timeout fired.

0.21.143 closes it in three places:

- The outer metablock loop rejects a metablock header whose parse consumed
  bits past the input (`bit_pos > input_len * 8`).
- Both compressed-metablock command loops — the trivial single-tree fast path
  and the full multi-tree path — return `"truncated brotli stream"` once
  consumed bits exceed the input, instead of decoding phantom zero symbols
  indefinitely.
- `rejects_truncated_stream_instead_of_spinning` feeds the exact artifact
  bytes to both `decoder::decode` and `BrotliCodec::decompress` and asserts an
  error. The test would hang if the guard regressed, which is the right way to
  pin a liveness fix.

Valid streams are unaffected: the whole brotli suite — 108 tests, including
multi-metablock and reference-encoded streams — passes.

## What the releases carry

- `omnizip` 0.21.139 on crates.io carries the XZ dictionary fix and the
  optimal-parser speedup; `omnizip-ffi-v0.21.139` carries all 11 platform
  tarballs, and the fix is in every later release.
- `omnizip` 0.21.140/0.21.141 carry Deflate64 parity, resumable raw-DEFLATE and
  the streaming readers.
- `omnizip` 0.21.142 carries FLAC parity; 0.21.143 adds the brotli truncation
  guard, and `omnizip-ffi-v0.21.143` carries the cdylib tarballs.
- Ruby gem 0.4.39 is the ruby platform gem plus 11 precompiled platform gems
  on the 0.21.139 engine (12 RubyGems entries); 0.4.40 is the ruby platform gem
  on 0.21.141; the 11 platform gems shipped with 0.4.41 on the 0.21.143
  engine and every later gem.
- PyPI and npm `omnizip` 0.21.143 carry the same Deflate64, resumable-DEFLATE,
  streaming-reader and FLAC code.
- Downstream, the LimniFS pin moved to `2bce047e` (limnifs#480), whose XZ
  dictionary test accepts the fixed decoder.

The SOTA gaps still tracked from the benchmark dataset are #897 (PPMd7), #900
(standard ZPAQ), #901 (GLZA encoder speed) and #902 (an LZMA/xz warm-start
seeded match finder). #899 closed in 0.21.142.

## Get it

- `cargo add omnizip` — [omnizip.org/rust](/rust)
- `gem install omnizip` · `pip install omnizip` · `npm install omnizip` — the
  current releases carry all of the above
- The two-week view across the engine and the Ruby tier:
  [December roundup](/blog/2026-12-25-december-roundup)
- Benchmark context: [every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks) ·
  [omnizip.org/benchmarks](/benchmarks)
