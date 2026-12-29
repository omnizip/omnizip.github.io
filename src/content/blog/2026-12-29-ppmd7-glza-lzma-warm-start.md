---
title: "7-Zip PPMd7 parity, a 200× faster GLZA grammar, and warm-start LZMA: the 0.21.148–0.21.153 line"
date: 2026-12-29
excerpt: "Five engine releases land the 7-Zip-parity PPMd7 port (byte-identical to 7zz, ~14 MiB/s), a batched GLZA grammar builder (32 KiB encodes in 7–30 ms, was 5–20 s), warm-start preset-dictionary LZMA2/xz with liblzma cross-checked interop and an output-identical max-ratio speedup, and the RustCrypto 0.11 stack with a 1.85 MSRV. Ruby 0.4.50–0.4.52, PyPI and npm 0.21.153 ship the same engine."
stats:
  - value: "0.21.153"
    label: "Rust crate — RustCrypto 0.11, GLZA batching, PPMd7, warm-start LZMA, PPMd7 header fix"
  - value: "808,507 / 768,940 B"
    label: "Calgary PPMd7 packed size at o=4 / o=6 — equal to 7zz"
  - value: "~14 MiB/s"
    label: "PPMd7 encode and decode on 2.25 MB of text (was 0.3–0.5 MiB/s)"
  - value: "0.4.52"
    label: "Ruby gem — 12 platform gems with the 0.21.153 engine; PyPI and npm at 0.21.153"
---

Four SOTA gaps and one dependency migration closed across engine
0.21.148 through 0.21.153, with matching binding releases (Ruby gem
0.4.50–0.4.52, PyPI and npm 0.21.153).

## PPMd7 becomes 7-Zip's Ppmd7 (#897, 0.21.150)

The PPMd7 codec is now a line-by-line port of 7-Zip's public-domain
`Ppmd7.c` / `Ppmd7Enc.c` / `Ppmd7Dec.c` — the PPMdH model in the Ppmd7z
variant — with the C arena kept as a `Vec<u8>` addressed by 32-bit
offsets. For the same order and arena size the encoder is byte-identical
to the C reference (checked over five inputs × five order/memory
configurations) and to `7zz`'s packed sizes on the 14-file Calgary
corpus:

| | custom PPM | 7-Zip Ppmd7 |
|---|---|---|
| Calgary o=4 | +8.3 % vs 7zz | **808,507 B** (= 7zz) |
| Calgary o=6 | +11.6 % vs 7zz | **768,940 B** (= 7zz) |
| decode throughput | 0.3–0.5 MiB/s | **~14 MiB/s** |
| encode throughput | 0.3–1.5 MiB/s | **~14 MiB/s** |

`SevenZipReader` decodes `PPMd` folders; `SevenZipWriter` gained
`SevenZipMethod::Ppmd`. The container is a 14-byte header (`PPMD\0`,
order, arena size, uncompressed size) around the raw 7z Ppmd7z stream;
the arena is sized from the input the way 7-Zip's encoder does. The
regression test `tests/ppmd7_calgary.rs` pins the exact 7-Zip packed
sizes and a release decode budget.

## GLZA encodes at ~1 MiB/s (#901, 0.21.149)

The grammar builder rebuilt its suffix array with a comparison sort on
every extracted rule and re-extended LCP runs by scanning — 5–20 s for
32 KiB. It now builds a Manber-Myers suffix array over symbol codes plus
Kasai LCP once per batch of up to 256 rules, walks candidates in the
original extractor's scan shape, resolves overlaps with a covered-position
map, and rebuilds the working sequence in one pass. Huffman code lengths
delegate to the shared package-merge builder. The wire format is
unchanged.

| corpus (32 KiB) | legacy ratio | new ratio | legacy grammar | new grammar |
|---|---|---|---|---|
| text | 0.1822 | **0.1681** | 4.47 s | **7 ms** |
| DNA | 0.2991 | **0.2970** | 19.19 s | **17 ms** |
| all-zero | 0.0398 | **0.0024** | 36 ms | 7 ms |

A 1 MiB text corpus encodes at ~1.8 MiB/s (previously ~0.0044 MiB/s).

## Warm-start LZMA2/xz + output-identical max-ratio speedups (#902, 0.21.151)

A public preset-dictionary API, wired through every level:

- `HashChainMatchFinder::new_seeded` / `Bt4MatchFinder::new_seeded` —
  match finders primed from a prefix, positions relative to the data;
- `encode_lzma2_stream_with_prefix` / `decode_lzma2_stream_with_prefix`
  and `xz_compress_with_options_and_prefix` / `xz_decompress_with_prefix`;
- `LzmaCodec::compress_with_prefix` / `decompress_with_prefix`;
  `has_static_dictionary` is now true.

Semantics follow liblzma's `preset_dict`: only the last `dict_size`
prefix bytes are used, stream positions count from the start of that
tail, the first chunk is a reset-level-2 chunk (new properties, no
dictionary reset). Interop was verified against liblzma 5.8.4's raw LZMA2
encoder/decoder with `preset_dict` in both directions (a reference
stream is pinned in `tests/lzma_warm_start.rs`). The `.xz` container has
no field to signal a preset dictionary, so warmed streams decode with
the same prefix through `xz_decompress_with_prefix`; cold streams stay
`xz -d`-compatible and byte-identical to before.

Max-ratio throughput, with produced bytes unchanged (FNV digests checked):

| change | level 9 | LimniFS max-ratio options |
|---|---|---|
| baseline | 3.76 s (1.69 MiB/s) | 3.85 s (1.65 MiB/s) |
| after | 3.11 s (2.05 MiB/s) | 2.94 s (2.16 MiB/s) |
| 4-byte input fixed cost | 64 ms → **8 ms** | 36 ms → **8 ms** |

6.36 MiB source corpus. The BT4 finder sizes its cyclic window to the
buffer (a level-9 64 MiB dictionary no longer allocates and zeroes
512 MiB for a 4 MiB input — provably identical tree links), the walk
loops hoist their locals and drop per-node checks, `skip_walk` is
branchless, and `mf_skip` hoists its stride test. The remaining cost is
the memory-latency-bound BT4 tree walk (~7.13 steps/byte, within ~10 %
of C xz in instructions); prefetch/unsafe is forbidden and changing the
parse would change the bytes, so the bound is documented in
`docs/lzma-warm-start.md` rather than chased.

## RustCrypto 0.11 (#928, 0.21.148)

`sha2` 0.11, `sha1` 0.11, `md-5` 0.11, `hmac` 0.13, `pbkdf2` 0.13,
`digest` 0.11, `aes` 0.9, `ctr` 0.10 (`cipher` 0.5) and `thiserror` 2
put a consumer such as LimniFS on one RustCrypto stack instead of two.
The declared MSRV follows the 0.11 floor: `rust-version = "1.85"`.

## A PPMd7 container fix, and the bindings (#939, 0.21.153)

The 7-Zip-compatible PPMd7 header puts the arena size at bytes 6..10 and
the uncompressed size at 10..14. The unknown-length decode path — what
the Ruby tier uses, and the py/ts bindings' own header sniff — still read
the old offset, so PPMd7 decoded through the ffi failed with a size
mismatch. Fixed in `omnizip-ffi`, `omnizip-py` and `omnizip-ts` with
regression tests (ppmd7/ppmd8 joined the ts smoke codec loop).

- **Ruby gem 0.4.52** (and 0.4.50/0.4.51) — 12 platform gems, shipped-audit green;
- **PyPI `omnizip` 0.21.153** — 15 wheels including macOS universal2;
- **npm `omnizip` 0.21.153**.

Separately, #900 was resolved by recording that `omnizip::zpaq` is
omnizip's own context-mixing codec and wire format — not the third-party
`zpaq` 7.15 CLI format.
