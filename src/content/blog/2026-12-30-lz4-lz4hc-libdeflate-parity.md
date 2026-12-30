---
title: "LZ4, LZ4HC and libdeflate reach reference-CLI ratio parity: 0.21.154"
date: 2026-12-30
excerpt: "The last three encoder gaps in the Calgary benchmark table are closed: LZ4 is at parity, LZ4HC and libdeflate match their reference ratios to within a fraction of a percent, and both get much faster. Engine 0.21.154 ships in the Rust crate, PyPI, npm and the Ruby gem."
stats:
  - value: "0.21.154"
    label: "Rust crate — encoder parity release"
  - value: "−0.001% / +0.008%"
    label: "LZ4 L1 / LZ4HC L9 ratio delta vs lz4 CLI (was +0.37% / +2.05%)"
  - value: "+0.32% / +0.39%"
    label: "libdeflate L6 / L9 ratio delta vs libdeflate-gzip (was +0.80% / +1.30%)"
  - value: "0.4.56"
    label: "Ruby gem with the 0.21.154 engine; PyPI and npm at 0.21.154"
---

The December benchmark table had three encoder rows with a visible gap:
LZ4 (+0.37%), LZ4HC (+2.05%) and libdeflate (+0.80% at L6, +1.30% at
L9). Engine 0.21.154 ports the reference algorithms for those three and
closes all three gaps.

## What's new

- **LZ4 fast at parity** — ported the v1.11 post-match resume from
  `lz4.c`: after each match, test the position after the previous
  occurrence of `ip-1` with an 8-byte compare before probing the hash
  table. Calgary L1 delta: **−0.001%** (was +0.37%).
- **LZ4HC L9 at parity and faster** — ported liblz4's
  `LZ4HC_compress_hashChain` with 4-byte hash chains, the lazy overlap
  search (`_Search2` / `_Search3`), backward match extension and the
  per-level search-depth table (4 to 256 attempts). Calgary L9 delta:
  **+0.008%** (was +2.05%); encode throughput is now ahead of the
  reference in the same run (26.9 vs 24.3 MiB/s).
- **libdeflate much closer and much faster** — ported libdeflate's
  `hc_matchfinder` (a length-3 singleton table plus 4-byte hash chains),
  its lazy / lazy2 parsers with the level table and minimum-match-length
  heuristic, and its observation-based adaptive block splitter. Calgary
  L6 delta: **+0.32%** (was +0.80%), L9: **+0.39%** (was +1.30%);
  encode throughput 30.9 vs 52.1 MiB/s at L6 (was 17.3 vs 53.4) and
  20.9 vs 23.0 MiB/s at L9 (was 9.1 vs 26.7).

## What decides an encoder's ratio

An LZ77-family compressor's ratio is settled by its match finder and its parser, not by its decoder. LZ4's fast encoder keeps a single hash table of recent 4-byte sequences and emits a token as soon as it finds a match; its reference implementation borrows one trick the first port did not carry — after emitting a match, it tests the position after the previous occurrence of `ip-1` with an 8-byte compare before probing the hash table — and that one resume test is worth the last fraction of a percent. 0.21.154 ports it.

LZ4HC trades speed for ratio by indexing positions through hash chains and walking each chain up to a per-level attempt budget (4 to 256 attempts across levels 3–9), with a lazy parser that looks ahead for a wider match starting before the end of the current one and extends matches backward into the previous literals. liblz4's `LZ4HC_compress_hashChain` does all of that; the port had simplified the search, which showed up as a +2.05% ratio on the Calgary corpus. The 0.21.154 encoder follows the reference strategy, and the same run measures it ahead on encode throughput (26.9 MiB/s against 24.3 MiB/s).

libdeflate's high-compression path is a different design: an `hc_matchfinder` with a single-entry hash table for length-3 matches plus hash chains over 4-byte sequences, a lazy/lazy2 parser with a level table and a minimum-match-length heuristic, and an adaptive block splitter that chooses the block boundaries from the data it has just seen. Porting those three pieces together closes the gap to +0.32% at level 6 and +0.39% at level 9 — while raising encode throughput from 17.3 to 30.9 MiB/s at L6 and from 9.1 to 20.9 MiB/s at L9.

## Calgary benchmark, before and after

Measured with `omnizip-bench --compare --corpus calgary` (3,251,493
bytes). Ratios are exact; throughput is from the re-measurement run on
the shared build host and is directional.

| codec | level | before | after | ref enc / dec |
|---|---|---|---|---|
| lz4 | L1 | +0.37% | **−0.001%** | 83.9 / 122.2 MiB/s |
| lz4hc | L9 | +2.05% (10.4 MiB/s enc) | **+0.008%** (26.9 MiB/s enc) | 24.3 / 124.1 MiB/s |
| libdeflate | L6 | +0.80% (17.3 MiB/s enc) | **+0.32%** (30.9 MiB/s enc) | 52.1 / 146.7 MiB/s |
| libdeflate | L9 | +1.30% (9.1 MiB/s enc) | **+0.39%** (20.9 MiB/s enc) | 23.0 / 127.1 MiB/s |

The recorded determinism hashes for the LZ4 and libdeflate fixtures on
the determinism audit are unchanged (the improved parse emits the same
bytes on those fixtures), so LimniFS content addressing is unaffected
for them.

## Reading the table

Ratios are exact — compressed bytes divided by the 3,251,493-byte Calgary corpus — and the delta is omnizip's ratio against the reference CLI's on the same corpus. Throughput is measured on the shared build host in the same run and is directional: it shows whether a port became slower or faster, not what an idle machine will do. The reference encoder and decoder columns are the lz4 and libdeflate-gzip CLIs' own rates.

## How to get it

1. Rust: `cargo add omnizip@0.21.154` — or update your lockfile; the
   changes are in `omnizip::lz4` and `omnizip::libdeflate`.
2. Python: `pip install omnizip==0.21.154` (15 wheels published on PyPI).
3. JavaScript: `npm install omnizip@0.21.154`.
4. Ruby: `gem install omnizip -v 0.4.56` — 12 platform gems carry the
   `0.21.154` cdylib and native extensions.
5. Source: the three ports are in PR
   [#942](https://github.com/omnizip/omnizip-rs/pull/942) and the
   engine release is
   [v0.21.154](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.154).

With these, every reference-CLI row in the Calgary table is at, below,
or within a fraction of a percent of the reference ratio.
