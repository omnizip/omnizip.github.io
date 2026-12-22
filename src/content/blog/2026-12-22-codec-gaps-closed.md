---
title: "Closing the codec gaps: PPMd trie repair, Deflate64 64K/lazy, FLAC validity and 1.6% of libFLAC"
date: 2026-12-22
excerpt: "The all-codec benchmark left five named gaps. A day later: PPMd7's context trie was storing paths backwards (now L6 +8.3%, L9 +11.6% vs 7zz instead of +25.8%/+68%), Deflate64 got its real 64 KB window and lazy parsing (L1 parity, L6/L9 +7.6%/+8.6%), FLAC streams now validate with libFLAC and encode at 3.2 MiB/s (+1.6% size vs flac -5), and GLZA's O(n²) boundary scan is gone (3× faster, still slow)."
stats:
  - value: "+1.63%"
    label: "FLAC vs flac -5 (0.5222 vs 0.5138), down from +5.56%; streams pass flac -t"
  - value: "+8.3% / +11.6%"
    label: "PPMd7 L6 / L9 vs 7zz (was +25.8% / +68%); L9 is no longer worse than L6"
  - value: "+0.33%"
    label: "Deflate64 L1 vs 7zz (parity); L6 +7.6% and L9 +8.6%, down from +13.5% / +14.6%"
  - value: "3×"
    label: "GLZA encoder speedup from a boundary map (still too slow for corpus-size input)"
---

The [2026-12-21 all-codec benchmark](/blog/2026-12-21-all-codec-benchmarks)
listed five measured gaps. Most came down to concrete bugs rather than missing
optimizations. All fixes are in omnizip-rs PR #885 and the refreshed numbers
are live on the [benchmarks page](/benchmarks).

## PPMd7 / PPMd8: the trie stored contexts backwards

The context trie kept paths oldest-first while prediction treated every node
as a suffix context. Sub-order contexts were wrong and suffix links almost
always jumped straight to the root — which made order 6 (level 9) *worse*
than order 4 (level 6). The path direction is now most-recent-first so
suffix links are parents, and the model adds PPM exclusion, adaptive
per-node escape weights, frequency rescaling and pruning of singleton deep
contexts.

| PPMd7 level | 2026-12-21 | 2026-12-22 | 7zz reference |
|---|---:|---:|---:|
| 1 | — | 0.3668 (+8.9%) | 0.3367 |
| 6 | 0.3245 (+25.8%) | **0.2794 (+8.3%)** | 0.2579 |
| 9 | 0.4118 (+68%) | **0.2736 (+11.6%)** | 0.2452 |

PPMd8 follows the same fix and shape: L6 0.3397 → 0.2855, L9 0.4242 →
0.2827 (no reference CLI).

## Deflate64: full 64 KB window and lazy parsing

The tokenizer was capped at 32 KB distances (Deflate64 distance codes 30/31
were not wired) and had a fixed greedy matcher. It now uses the full 64 KB
window, zlib-style per-level chain/nice tuning and one-step lazy parsing.

| Deflate64 | 2026-12-21 | 2026-12-22 | 7zz reference |
|---|---:|---:|---:|
| L1 | — | **0.3356 (+0.33%)** | 0.3345 |
| L6 | 0.3451 (+13.5%) | **0.3272 (+7.6%)** | 0.3040 |
| L9 | 0.3451 (+14.6%) | **0.3271 (+8.6%)** | 0.3011 |

## FLAC: valid stereo streams, +1.63% vs flac -5

The side channel in left/side, right/side and mid/side stereo must be coded
at `bps + 1` bits; both our encoder and decoder used `bps`, so libFLAC
rejected our stereo streams. Fixed in both directions, and `flac -t` now
accepts our output. Three more fixes closed the size gap: the LPC order
pruning was inverted (only order 16 was ever tried), stereo assignment now
uses an order-2 residual proxy that matches libFLAC's right/side choice on
every frame, and the encoder caches its chosen Rice partition order and uses
a single-pass Rice parameter search.

| FLAC | 2026-12-21 | 2026-12-22 | libFLAC reference |
|---|---:|---:|---:|
| ratio vs `flac -5` | 0.5424 (+5.56%) | **0.5222 (+1.63%)** | 0.5138 |
| ratio vs `flac -8` | 0.5424 (+6.90%) | **0.5222 (+2.92%)** | 0.5073 |
| encode MiB/s | 1.9 | 3.2 | 72.3 (-5) |
| decode MiB/s | 50.0 | 72.6 | 100.6 (-5) |

## GLZA and the remaining gaps

GLZA's per-pass candidate alignment scanned the symbol sequence from the
start for every suffix-array entry, an O(n²) pass. A precomputed boundary
map makes it O(1): the 32 KiB Calgary prefix now encodes at 0.0044 MiB/s
instead of 0.0015 MiB/s (3×), with the same ratio. It is still far from
usable on corpus-size input — the suffix array and LCP array are rebuilt for
every extracted rule, which needs a RePair-style rewrite rather than a fix.

Still open after this round:

- **PPMd7/Deflate64 ratios** remain +8–12% and +7.6–8.6% behind 7-Zip; the
  model needs a SEE-style escape estimator and the Deflate64 encoder an
  optimal parser.
- **ZPAQ** is a simplified custom context-mixing module, not the ZPAQ
  standard; a full implementation remains future work.
- **Deflate64/PPMd throughput** in the published table is still the
  2026-12-21 directional measurement; this shared machine was too loaded on
  2026-12-22 to re-time them.
