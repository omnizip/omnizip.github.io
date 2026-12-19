---
title: "Reference-tool parity, all the way down — the last gaps close"
date: 2026-12-19
excerpt: "The remaining measured gaps against the reference compressors are closed. Brotli q11 lands within 0.03% of brotli -q 11 and matches its encode speed; zstd L9, deflate and bzip2 sit within 1.2–1.5× of their CLIs with sizes unchanged; zip/7z listing now runs on the Rust archive tier; and cabriolet-rs completed its write side with byte-identical CHM, HLP and LIT writers."
stats:
  - value: "+0.03%"
    label: "Brotli q11 per-file Calgary vs brotli -q 11 (856,899 vs 856,673 B)"
  - value: "1.00×"
    label: "Brotli q11 encode time vs reference (4.35 s vs 4.38 s)"
  - value: "7×"
    label: "faster bzip2 decode (0.672 s → 0.096 s per-file at L9)"
  - value: "4,004"
    label: "Ruby specs green on auto, forced-Rust and pure-Ruby paths"
---

The [Calgary comparison](/blog/2026-12-18-compression-benchmarks) left a
short list of honest gaps: Brotli q11 was 0.60% larger than `brotli -q 11`
and about a third slower, zstd's lazy levels were 1.5–2.7× behind
`zstd -6/-9`, deflate was ~1.6–2× behind `gzip`, bzip2's encoder was ~2.3×
behind `bzip2`, and zip/7z listing was still parsed in Ruby. All of those
are now closed.

## The numbers

Calgary corpus, 18 files, 3,251,493 bytes, compressed file by file;
reference CLIs on the same machine, release build.

| Codec (level) | omnizip-rs bytes | Reference bytes | Delta | Encode vs reference |
|---|---:|---:|---:|---:|
| Brotli (q6) | 974,525 | 979,682 | −0.53% | — |
| Brotli (q9) | 956,796 | 960,391 | −0.37% | — |
| Brotli (q11) | 856,899 | 856,673 | +0.03% | ~1.00× (4.35 s vs 4.38 s) |
| zstd (L6) | 994,344 | — | size unchanged | 1.32× |
| zstd (L9) | 973,306 | — | size unchanged | 1.46–1.50× |
| deflate (L6) | unchanged | — | byte-identical output | 1.24× |
| deflate (L9) | unchanged | — | byte-identical output | 1.19× |
| bzip2 (L9) | 866,582 | 866,501 | +81 B | 0.17–0.22 s vs 0.17–0.19 s |

LZMA L9 (0.2726 vs `xz -9e` 0.2718), zstd L19 (0.2834 vs 0.2833) and
deflate L9 (0.3258 vs 0.3260) are unchanged from the
[previous table](/blog/2026-12-18-compression-benchmarks).

## Brotli q11: reference-faithful from top to bottom

The HQ encoder now does per-256 KiB-lgblock match collection and DP like
the reference, with tree stitching, carried distance cache, the last-insert
rule and `ExtendLastCommand`; exact distance-code pricing and the reference
`FastLog2` table; `BrotliOptimizeHuffmanCountsForRle` histogram RLE; the
reference Huffman tree builder and context-map encoder; and wide-alphabet
distance clustering at q10+. The single-stream q6/q9 sizing gap also closed
(meta-blocks of 128 KiB / 320 KiB instead of one block over the whole
input), landing at 954,741 (q6, ref 956,617) and 948,165 (q9, ref 943,326,
+0.51%); q11 single-stream is 861,180 vs ref 861,349.

## zstd, deflate, bzip2

- **zstd L5–12** now uses a port of `ZSTD_RowFindBestMatch` for the lazy
  parser, and the sequence executor copies matches with slice operations
  (bulk copy, or period copy plus run doubling for overlapping matches)
  instead of a per-byte modulo: a 6.8 MiB columnar payload decodes at
  355 → 452 MB/s at L9 and 364 → 529 MB/s at L19; a period-5 RLE payload
  goes 583 → 1311 MB/s. L9 encode is 1.46–1.50× `zstd -9` (was 2.7×),
  L6 1.32× (was 1.54×), sizes within 0.2%.
- **deflate** got a preallocated chain table, slice-window prefix compares,
  a length-symbol LUT, O(1) distance symbols and an 8-bit bit-reversal
  table. L6 is 1.24× `gzip -6`, L9 1.19× `gzip -9`, **output byte-identical**.
- **bzip2** encodes blocks in parallel (up to min(blocks, cores, 8)),
  concatenating per-block bit streams in order — output byte-identical
  (Calgary L9 sha256 unchanged). Decode got a fast Huffman lookup and a
  combined LF table: per-file L9 0.672 s → 0.096 s (~7×), the concatenated
  corpus 0.79 s → 0.13 s against `bzip2 -d`'s ~0.11 s.

## The last Ruby-parsed reader: zip and 7z listing

Format-reader **extraction** was already on the `ozip_arch_*` tier
([the full-parity post](/blog/2026-12-18-full-rust-parity)). Now **listing**
metadata is too: `ArchiveEntry` carries compressed size, CRC, DOS
time/date, raw attributes and stream flags; `ozip_arch_entry_*` accessors
expose them; and zip `#list_entries` / `#list_entry_details` and 7z
`#list_files` build their rows from `Backends.archive_entry_infos` when the
cdylib supports it, falling back to the Ruby readers otherwise.

On the spec corpus, 6/6 zip fixtures and 42/45 7z fixtures list through
Rust byte-identically to the Ruby readers. The three exceptions are legacy
7z fixtures with invalid start-header CRCs (7-Zip reports zero files);
the Rust reader rejects them and the Ruby path serves the listing. The
full gem suite is 4,004 examples with 0 failures on all three backends:
`auto`, `OMNIZIP_BACKEND=rust`, and `OMNIZIP_NO_RUST=1`.

## cabriolet-rs: write side complete

The Rust `cabriolet` crate reached **0.1.6** with byte-identical writers for
CHM, HLP (QuickHelp and WinHelp 3/4) and LIT, matching Ruby-generated
fixtures for all five formats (including the pre-existing LIT fixture) and
closing the last items of the write-side milestone. The Ruby `cabriolet`
gem (0.3.9) routes every reader and extractor through it.

## Get it

- Codec crates: crates.io at **0.21.132** (`cargo add omnizip-brotli`,
  `omnizip-zstd`, `omnizip-libdeflate`, `omnizip-bzip2`, …)
- Ruby gems: `omnizip` **0.4.29**, `cabriolet` **0.3.9**
- Product page: [/rust](/rust) — the crate map, the format registry and the
  Calgary parity table
