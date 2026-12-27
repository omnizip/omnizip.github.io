---
# ARCHIVED — not in the blog collection. This note was folded into
# /blog/2026-12-24-codecs-reach-parity ("XZ dictionary sizes honoured");
# the original URL redirects there. Kept verbatim, never deleted.
title: "XZ dictionary sizes honoured, and a faster optimal parser"
date: 2026-12-24
excerpt: "Omnizip 0.21.139 fixes the XZ LZMA2 dictionary-size property in both encoder and decoder, so 32 MiB-dictionary streams round-trip and declare the right window to conformant decoders. The optimal parser also gets a byte-identical speedup, and Ruby 0.4.39 ships the new engine."
stats:
  - value: "0.21.139"
    label: "Rust crate — XZ dictionary property fix + optimal-parser speedups"
  - value: "0.4.39"
    label: "Ruby gem — ruby plus 11 platform gems with the 0.21.139 engine"
  - value: "−3.8%"
    label: "instructions retired on the 16 MiB source-tree benchmark (cycles −7.1%)"
  - value: "12"
    label: "RubyGems entries for 0.4.39 (ruby + 11 platforms)"
---

## XZ dictionary-size property (#884)

Two defects shared one cause: the LZMA2 dictionary-size property byte was
not wired through.

- The XZ **encoder** always wrote dictionary code 40 (4 GiB − 1) in the
  block header, regardless of `dict_size`.
- The XZ **decoder** validated the property byte and then discarded it,
  hard-wiring a 16 MiB window. A stream legitimately compressed with a
  32 MiB dictionary failed to decode when a match reached beyond 16 MiB.

Both now use shared helpers in `omnizip::lzma::lzma2`:
`lzma2_dict_size_from_prop` and `lzma2_dict_size_to_prop`. The encoder
declares the real dictionary size, the decoder passes the declared window
to `decode_lzma2_stream_with_dict`, and the 7z LZMA2 decoder and FFI
property helpers share the same mapping. Recorded LZMA determinism hashes
were refreshed for the corrected block headers.

## Faster optimal parser (#890)

- Hot price/state helpers (`rc_bit_*_price`, `BitModel`, `LzmaState`,
  `LengthEncoder::price`, `get_*_price`, `memcmplen`) are inlined.
- `Bt4MatchFinder::skip_walk` follows the reference `bt_skip_func` shape:
  one byte check, then word-at-a-time extension.

Measured on a 16 MiB source-tree corpus at the LimniFS max-ratio config
(`use_optimal_parser`, nice 64, lc 4, pb 0, greedy 64, skip stride 2,
dict 32 MiB): identical output checksum, instructions retired 45.70e9 →
43.96e9 (−3.8%), cycles 42.62e9 → 39.61e9 (−7.1%).

Model-preserving parallel blocks remain impossible in standard `.xz`:
every XZ block's first LZMA2 chunk must reset state, models and
dictionary, and model-carrying chunks are inherently sequential. Exact
support would require a container/stream variant with matching decoder
support.

## Releases

- `omnizip` 0.21.139 on crates.io; `omnizip-ffi-v0.21.139` carries all
  11 platform tarballs; the fix is in every later release.
- Ruby gem 0.4.39 — ruby plus 11 platform gems on RubyGems, and every
  later gem.
- The LimniFS downstream pin moved to `2bce047e` (limnifs#480), whose XZ
  dictionary test accepts the fixed decoder.

## Get it

- `cargo add omnizip` — [omnizip.org/rust](/rust)
- `gem install omnizip` · `pip install omnizip` · `npm install omnizip` —
  the current releases carry the fix
- Benchmark context: [every codec against the reference tools](/blog/2026-12-21-all-codec-benchmarks) ·
  [omnizip.org/benchmarks](/benchmarks)
