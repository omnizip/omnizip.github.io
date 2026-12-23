---
title: "Ruby 4.1 platform gems and Ractor-safe parallel pools"
date: 2026-12-23
excerpt: "Omnizip 0.4.37 ships platform gems whose native extensions cover Ruby 3.2 through 4.1, built on the rake-compiler-dock rc2 image. The parallel worker and thread pools now run sequentially inside a non-main Ractor, and thirteen Ractor specs cover registries, codecs, archives, extraction, pure lookup tables and the pools."
stats:
  - value: "5"
    label: "Ruby ABIs in every platform gem — 3.2, 3.3, 3.4, 4.0 and 4.1"
  - value: "0.4.37"
    label: "Ruby gem release — ruby plus 11 platform gems"
  - value: "13"
    label: "Ractor spec examples across Ruby 3.3, 3.4, 4.0 and 4.1"
  - value: "2"
    label: "parallel pools that switch to inline work inside a Ractor"
---

## Ruby 4.1 platform gems

Cross-building a Ruby 4.1 extension needs the rake-compiler-dock 1.13 line.
`rb_sys` 0.9.130 pins rake-compiler-dock 1.12.0, whose cross-rubies map has no
Ruby 4.1, so `gem-build` now:

- selects the published rc2 dock image tag `docker-rake-compiler-dock-1.13`
  (`rbsys/<platform>` on Docker Hub),
- passes the image's Ruby set directly through
  `RUBY_CC_VERSION: 4.1.0:4.0.7:3.4.11:3.3.12:3.2.11` — omitting
  `ruby-versions` avoids the pinned 1.12.0 resolver rejecting 4.1,
- enables `rb-sys`'s `stable-api-compiled-fallback` in both native extensions,
  so source builds compile the stable API from the installed Ruby headers,
- runs Ruby 4.1 CI legs on Linux and macOS, installing Rust and libclang where
  a dependency still builds from source.

Every platform gem now carries `3.2/`, `3.3/`, `3.4/`, `4.0/` and `4.1/`
native bundles, and its requirement is `>= 3.2, < 4.2.dev`.

## Ractor-safe parallel pools

Issue #210 flagged the remaining class-level state and the thread-pool worker:

- `Omnizip::Parallel::WorkerPool` — Fractor's `Supervisor` keeps class-level
  state and a supervisor thread, so it cannot run in a non-main Ractor. Inside
  a Ractor the pool now processes each work item inline; the main Ractor keeps
  the Fractor/Ractor pool.
- `Omnizip::Parallel::ThreadPool` — threads inside one Ractor share its GVL,
  so the pool runs items sequentially there and keeps the thread pool on the
  main Ractor.
- Pure lookup tables stay eager and deeply frozen (CRC32 and CRC64 tables are
  `Ractor.shareable?`), progress and other configuration stays per-Ractor, and
  the Ractor suite now covers the pools, the tables and OLE dirents.

## Notes

- Ruby 3.4 on Windows skips the Ractor suite: that runtime's Ractor
  implementation deadlocks when the full suite reaches the Ractor examples,
  while the same examples pass standalone and on every other platform.
- The `lutaml` dependency chain is landing its own Ruby 4.1 platform gems; the
  Ruby 4.1 CI legs compile it from source with the same rb-sys fallback.
