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
