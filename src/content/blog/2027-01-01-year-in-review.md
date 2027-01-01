---
title: "The Omnizip team wishes the community a happy New Year and summarizes the progress of 2026"
date: 2027-01-01
excerpt: "The Omnizip team wishes the community a happy New Year. The year 2026 consolidated the Rust engine and archive formats into one package per runtime, added streaming and bounded-memory codec paths, improved FLAC, Deflate64, PPMd7, GLZA, LZMA, Zstandard, LZ4, LZ4HC, libdeflate and Brotli output, and introduced WebAssembly codec support. At the start of 2027 the project has added cross-runtime determinism verification, archive-parser fuzzing, extraction-policy hardening, security policies, a CycloneDX software bill of materials and published proof pages, and it records the boundaries that remain."
category: Announcement
stats:
  - value: "4"
    label: "Four runtimes share one deterministic engine."
  - value: "40"
    label: "Feature-gated modules live in the single Rust crate."
  - value: "16"
    label: "Recorded fixture-codec vectors are checked across Rust, Python, Ruby and Node.js."
  - value: "0.21.169 / 0.4.69"
    label: "The latest published engine and Ruby gem releases are 0.21.169 and 0.4.69."
---

As 2026 closes and 2027 begins, the Omnizip team thanks everyone who used the engine and its bindings, tested releases, reported issues and contributed changes during the year, and wishes the community a happy New Year. The year brought the project from separate codec, archive-format and extraction packages to one deterministic engine behind Rust, Ruby, Python and TypeScript, and the first days of 2027 have added the verification, security and documentation work that makes those claims testable.

## The year 2026 has unified one compression engine for every runtime

The central change of 2026 is that the same Rust engine now serves every supported runtime under the single `omnizip` name. The consolidation replaced separate packages for the compression engine, archive formats and recursive extraction with one Rust crate, one Ruby gem, one Python wheel and one npm package, each shipping the same engine in a precompiled form. The Ruby gem keeps its pure-Ruby reference implementation as a portable fallback, the Python package ships abi3 wheels for Linux, macOS and Windows, and the TypeScript package compiles the engine to WebAssembly (WASM).

The archive format layer received the same treatment at the end of the year. Release 0.21.159 flattened the archive formats into top-level modules, so CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB and InstallShield sit beside ZIP, TAR, 7z and the other containers instead of being grouped under a vendor-named feature. Release 0.21.160 renamed the recursive extraction feature to `extraction` in every runtime, so the Rust module, Python module, TypeScript object and Ruby extension and executable share the vocabulary of the public `Omnizip::Extraction` namespace and the `/ruby/extraction` documentation page.

The one-engine design serves content-addressed storage, reproducible builds, package and font pipelines, legacy archive migration and multi-runtime applications. A single encoder implementation produces the same output regardless of the calling language, and a format fix reaches every binding through the same release.

## The codec and format work of 2026 has reached reference-level ratios and added streaming paths

Releases 0.21.139 through 0.21.160 added streaming readers for TAR, ZIP, gzip and raw DEFLATE, resumable raw DEFLATE decoding, a bounded-memory gzip encoder and a block-level Zstandard decoder. The same release line added Deflate64 creation, improved FLAC encoding through windowed linear predictive coding and stereo layout, corrected XZ dictionary handling, and fixed the Brotli decoder's handling of truncated streams.

Later releases in the year brought PPMd7 parity with 7-Zip, batched GLZA grammar construction, an opt-in LZMA warm-start mode, Zstandard, LZMA and libdeflate ratio parity, LZ4 and LZ4HC ratio parity, large-window Brotli encoding for inputs above 16 MiB, and WASM codec paths that no longer depend on a native wall clock. The codec benchmark tables report ratios on the 3,251,493-byte Calgary corpus against xz 5.8.4, zstd 1.6.0, brotli 1.2.1, gzip 428, bzip2 1.0.8, lz4 1.11.1, libdeflate-gzip 1.25, 7zz 26.00 and flac 1.5.0. The published ratios are exact measurements; the throughput columns remain directional measurements on one host, and the benchmark page states that limit explicitly.

The year also strengthened the interoperability record. The ZIP reader accepts the legacy Zstandard method identifier 20 alongside the current identifier 93, encrypted ZIPX round trips are covered for BZip2, LZMA and Zstandard entries, and the 7z reader decodes the BCJ-ARM64 and BCJ-ARMThumb branch/call/jump (BCJ) filters alongside the existing x86, ARM, PowerPC, IA-64 and SPARC filters. The RISC-V BCJ filter and the BCJ2 multi-stream filter remain unsupported and return explicit errors.

## The verification and security program has made proof part of the project at the start of 2027

The 2027 work completed at the turn of the year made verification a first-class part of the project. The repository now records 16 fixture-codec determinism vectors in `tests/determinism/runtime_vectors.json` and checks them across the Rust engine, the Python wheel, the Ruby gem and the Node.js WASM package through `scripts/determinism_matrix.py` and a cross-platform workflow. The Python wheel and the TypeScript WASM package produced identical output for all 16 vectors in local verification, and the Ruby binding records the LZ4 combination as skipped because that binding does not expose the codec. The [determinism proof page](/determinism) publishes the table and the [raw vector data](/data/determinism-vectors.json).

Archive handling received its own verification work. New fuzz targets exercise ZIP, TAR, 7z, RAR, CAB, CHM, HLP, LIT, OLE, ISO, XAR and RPM parsers together with the extraction walker, and regression fixtures cover hostile archive patterns reported in 2026. The extraction policy now enforces a maximum entry count, a compression-ratio grace floor, duplicate-path and case-collision handling, and a shared expansion budget across nested archives in addition to the existing path-traversal, absolute-path, symlink, size and depth limits. The Zstandard decoder received a review against the Zstandard 1.6.0 security fixes, with malformed-stream regression tests for zero-run table patterns that could previously fail to terminate.

The security and compliance surface is now explicit. Each of the four code repositories contains a `SECURITY.md` policy and enables GitHub private vulnerability reporting. A CycloneDX software bill of materials (SBOM) generator lists the 199 Rust dependency components, the SBOM workflow regenerates and validates the file, and the release binary workflow attaches GitHub build-provenance attestations to the published tarballs. The [security page](/security) summarizes the defaults, the disclosure route and the work that remains.

The interoperability program now includes a generated matrix script and workflow, `scripts/interop_matrix.py`, which verifies that archives created by `ozip` open in 7zz, bsdtar, tar, Python `zipfile` and Python `tarfile`, and that `ozip` extracts archives created by those tools. The benchmark harness has gained archive create-and-extract comparison against bsdtar and 7zz and a memory-scaling mode that compares one-shot and streaming gzip peak resident memory. Linux and Windows benchmark jobs succeeded during the cycle, while the macOS benchmark jobs were queued on runner capacity at publication; the project therefore does not present a completed cross-platform speed or memory ranking.

The bindings and command-line surface gained practical checks during the same period. The TypeScript package now provides Web Streams adapters for codecs and archives, a module Web Worker example, a browser smoke test that compares browser bytes with Node.js bytes, and a release-budget script that measures artifact size, cold-start time, resident memory and first-operation Zstandard throughput. The Python package publishes both GIL-enabled `cp310-abi3` wheels and free-threaded `cp314-cp314t` wheels for Linux x86_64/aarch64, macOS arm64/x86_64 and Windows x64; smoke jobs assert the GIL stays disabled through import and concurrent work. The Python 3.15 stable free-threaded ABI (`abi3t`) remains documented for the future interpreter. The Ruby gem includes a serial-versus-Ractor parallel benchmark, a Ractor parallel stress specification, a `Ractor::Port` smoke check and platform-gem application binary interface (ABI) verification for Ruby 4.0 and 4.1. The `ozip` command-line interface (CLI) has a release workflow for Linux, macOS and Windows binaries, a manual page, bash, zsh and fish completions, and a metadata command that emits JavaScript Object Notation (JSON).

The website accompanies the engine work with a capability, use-case and resource structure. The new pages include [features](/features), [formats](/formats), [extraction](/extraction), [comparison](/compare), [use cases](/use-cases), [migration](/migrate), [documentation](/docs), [compatibility](/compatibility), [security](/security), [CLI](/cli), [FAQ](/faq), [changelog](/changelog), [determinism proof](/determinism) and an [in-browser WASM demonstration](/demo) that runs deterministic compression, ZIP creation and extraction locally without uploading input. The [benchmark page](/benchmarks) links to the raw data file and keeps the limits of the current measurements visible.

## The project starts 2027 with explicit boundaries and published limits

The team has chosen to state what remains outside the current implementation in the same place as the accomplishments. The implementation now includes ar/deb, LHA/LZH, WARC and mtree readers and writers; bzip3 and LZFSE codecs with reference fixtures and byte-parity tests; ZIP methods 95 (XZ), 98 (PPMd version I rev 1) and 99 IPA LZFSE, with explicit boundaries for method 91 ZEE encryption and full GNU sparse TAR reconstruction; deterministic IDML/EPUB package writing and bounded ZIP reading; an opt-in `tokio` feature with async streaming adapters; a 7z writer Delta/BCJ filter pipeline; and Zstandard seekable framing, patch-from/prefix APIs and RFC 9842 dictionary framing. Performance work added slicing-by-8 CRC-32, Deflate64 encode/inflate optimizations with byte-identical output, and streaming archive extraction. The remaining boundaries are read-only UDF, SquashFS and WIM support (permanent scoping decision), broader RAR write coverage (proprietary compression boundary), and the documented accepted-risk decision for dirfd-relative no-follow extraction writes. The workspace keeps `#![forbid(unsafe_code)]`, so architecture-specific SIMD intrinsics are not introduced and optional portable `wide` paths remain the accelerator strategy.

The project also does not claim measured archive-level speed or memory superiority over libarchive or 7-Zip, because those comparisons are not complete. The benchmark harness and workflows exist to produce that evidence, and the published pages state which measurements are exact and which remain directional or queued. The detailed decisions are recorded in `docs/2027-scope-boundaries.md`, and the issue history and pull requests across the five repositories preserve the record of the work.

## The Omnizip team thanks the community and wishes a happy New Year

The Omnizip team is grateful to the users, testers, reviewers and contributors who exercised the engine during 2026, reported failures on real archives and helped make the deterministic behavior and format coverage more reliable. The team wishes the community a happy New Year and a productive, peaceful year in 2027. Work on the remaining boundaries will continue with the same rule that has guided the last year: measured evidence and complete sentences about limits come before claims, and the same deterministic engine serves every runtime.

## The product and source links are listed below

- Rust engine and command-line tools: [omnizip-rs](https://github.com/omnizip/omnizip-rs) and the [Rust runtime page](/rust)
- Ruby gem: [omnizip](https://github.com/omnizip/omnizip) and the [Ruby runtime page](/ruby)
- Python package: [omnizip-py](https://github.com/omnizip/omnizip-py) and the [Python runtime page](/python)
- TypeScript package: [omnizip-ts](https://github.com/omnizip/omnizip-ts) and the [TypeScript runtime page](/typescript)
- Website and proof pages: [omnizip.org](https://www.omnizip.org), [determinism proof](/determinism), [security](/security), [compatibility](/compatibility), [benchmarks](/benchmarks) and [in-browser demo](/demo)
