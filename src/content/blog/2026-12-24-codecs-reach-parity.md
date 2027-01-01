---
title: "Omnizip has added streaming archive readers, resumable DEFLATE decoding and bounded-memory compression"
date: 2026-12-28
excerpt: "Releases 0.21.139 through 0.21.147 add checkpointed DEFLATE, streaming readers, bounded-memory gzip and Zstd paths, Deflate64 parity and FLAC gains."
stats:
  - value: "0.21.139–0.21.147"
    label: "The release line spans omnizip 0.21.139 through 0.21.147."
  - value: "0.5031"
    label: "The FLAC encoder produces a ratio of 0.5031 on the synthetic stereo PCM set, against 0.5138 for libFLAC -5."
  - value: "0.3013"
    label: "Deflate64 produces a ratio of 0.3013 at levels 6 and 9 on the Calgary corpus, against 0.3040 and 0.3011 for 7-Zip 26.00."
  - value: "32 MiB"
    label: "The XZ encoder and decoder now honour declared dictionary sizes up to 32 MiB."
---

## Large archive workloads require bounded memory and random access

If your application processes archives, you often need to read a member without holding the whole archive in memory, resume a compressed stream from a previous position, or compress a file larger than the available memory without changing the bytes that the one-shot encoder produces. Omnizip 0.21.139 through 0.21.147 addresses those requirements by adding resumable raw DEFLATE state, streaming reader and writer interfaces, and a block-level Zstandard (Zstd) decoder. The same release line improves Deflate64, FLAC and XZ output and correctness, and the Ruby binding gains parity with the Rust engine for PPMd7 and Ruby 4.1 support. We cover each change below, with the measured results where we have them.

## Resumable raw DEFLATE decoding provides checkpoints at any input or output offset

`RawDeflateDecoder` is an incremental implementation of RFC 1951 that lets you take a cloneable `RawDeflateSnapshot` checkpoint at any input or output offset. The snapshot records the bit position, the pending match and the history window, and `RawDeflateDecoder::from_snapshot` resumes decoding from that state. Its output matches whole-stream decompression byte for byte across arbitrary input chunk sizes.

```rust
use omnizip::deflate::RawDeflateDecoder;

let mut decoder = RawDeflateDecoder::new();
let mut output = vec![0u8; 64 * 1024];
let progress = decoder.decode(&compressed[..], &mut output)?;
let snapshot = decoder.snapshot();
// Resume later with RawDeflateDecoder::from_snapshot(&snapshot).
```

## Streaming readers process TAR, ZIP, gzip and raw DEFLATE archives with bounded memory

The release line adds four reader interfaces for when you cannot load an entire archive into memory. `RawDeflateStreamingDecoder` and `raw_deflate_reader()` provide incremental raw DEFLATE decoding through `std::io::Read`. `GzipStreamingDecoder` and `gzip_reader()` handle multi-member gzip streams with header fields and cyclic redundancy check (CRC32) and ISIZE verification. `TarStreamReader<R: Read>` yields metadata through `next_entry()` while the caller streams the current entry body, and it handles GNU long names and pax records. `ZipStreamReader<R: Read + Seek>` parses the central directory, including ZIP64 entries, by seeking and returns per-entry readers for STORE and DEFLATE entries with CRC verification at end of file.

`TarStreamReader` also exposes `entry_data_offset()`, `entry_data_len()` and `stream_position()` after `next_entry()`. These methods return the absolute byte offset and declared length of the current entry data, account for GNU long-name blocks, pax extended headers and padding, and remain correct when an entry body is skipped unread, which allows a mounted filesystem to build its index in one pass.

## The gzip encoder and Zstandard decoder operate within bounded memory

`GzipStreamingEncoder` and `GzipWriter` produce a gzip stream incrementally, and the concatenation of all bytes returned by the encoder equals `compress(all_input, options)` for every input chunk size. Compression level 6 is the default, and `GzipStreamingEncoder::with_level` selects another level. The encoder retains the 32 KiB window, the 261-byte look-ahead and at most two blocks of tokens, so its memory use doesn't grow with the input size.

```rust
use omnizip::archive_core::formats::gzip::{GzipOptions, GzipStreamingEncoder};

let mut encoder = GzipStreamingEncoder::new(&GzipOptions::default());
let mut output = encoder.write(&header_bytes);
output.extend(encoder.write(&payload_chunk));
output.extend(encoder.finish()?);
```

`ZstdBlockStreamingDecoder` and `zstd_reader` parse frame and block headers as compressed bytes arrive, decode one block at a time, and return every plaintext byte that has left the back-reference window. The retained state is the block in flight, which is at most the 128 KiB block limit, a history bounded by `min(Window_Size, max_window)` and the current call output. What happens if a match needs a window larger than 8 MiB? The `max_window` value defaults to 8 MiB, and such a match fails with guidance to raise the limit through `with_max_window`. A call returns at most 4 MiB before it stops consuming input, and the frame checksum is verified incrementally through a streaming XXH64 implementation.

```rust
use omnizip::zstd::zstd_reader;

let mut reader = zstd_reader(File::open("image.tar.zst")?);
std::io::copy(&mut reader, &mut sink)?;
```

## Deflate64 creation matches 7-Zip 26.00 output on the measured corpus

Deflate64 is an extended variant of DEFLATE with a 64 KiB window and ZIP method 9. Creating Deflate64 streams was the last part of Omnizip's DEFLATE family that lagged behind a reference tool, at 7.6% to 8.6% behind 7-Zip at levels 6 and 9. Release 0.21.141 closes that difference by running a binary-tree match finder and a dynamic-programming parser at levels 4 through 9, with an integer log2 price model so that output does not depend on floating-point arithmetic.

| Level | omnizip 0.21.139 | omnizip 0.21.141 | 7-Zip 26.00 |
|---|---|---:|---:|
| L1 | 1,091,112 (0.3356) | 1,061,214 (0.3264) | 1,087,506 (0.3345) |
| L6 | 1,063,983 (0.3272) | 979,662 (0.3013) | 988,470 (0.3040) |
| L9 | 1,063,580 (0.3271) | 979,662 (0.3013) | 979,189 (0.3011) |

We measured the outputs on the 18-file Calgary corpus, which totals 3,251,493 bytes, and they round-trip through 7-Zip byte for byte. If you write ZIP files with method 9, level 6 is now smaller than 7-Zip on this corpus and level 9 is within 0.05%.

## The FLAC encoder has been measured against libFLAC

The FLAC work addresses issue [#899](https://github.com/omnizip/omnizip-rs/issues/899), which requested FLAC output within 1% of `flac -5`, encoding at 10 MiB/s or more and decoding at 100 MiB/s or more. Release 0.21.142 exceeds those targets on the synthetic stereo PCM set. If you encode FLAC, the new encoder reaches 0.5031 on this set, below libFLAC -5 and -8, and encodes at 22.8 MiB/s.

| Metric | Before | After | libFLAC -5 | libFLAC -8 |
|---|---:|---:|---:|---:|
| Ratio | 0.5223 | 0.5031 | 0.5138 | 0.5073 |
| Encode throughput | 3.2 MiB/s | 22.8 MiB/s | 74.1 MiB/s | 34.9 MiB/s |
| Decode throughput | 72.6 MiB/s | 127.8 MiB/s | 126.2 MiB/s | 111.1 MiB/s |

The encoder applies a deterministic smoothstep Tukey(0.5) taper before autocorrelation without a libm dependency, which preserves byte-identical output across platforms. The decoder uses a 64-bit-window Rice decoder. Validation against the reference decoder also identified a specification error in right-side stereo streams, where channel assignment 9 had the channels exchanged in both the encoder and the decoder. With the layout corrected, `flac -t` accepts the output and `flac -d` reproduces the source pulse-code modulation (PCM) samples bit for bit.

## XZ streams declare and honour their dictionary sizes

Issue [#884](https://github.com/omnizip/omnizip-rs/issues/884) identified two related defects in the LZMA2 dictionary-size property. The encoder always wrote dictionary code 40, which declares a 4 GiB minus 1 dictionary, regardless of the configured dictionary size. The decoder validated the property byte and then discarded it, which hard-wired a 16 MiB window and caused streams compressed with a 32 MiB dictionary to fail when a match reached beyond 16 MiB. Both sides now use `lzma2_dict_size_from_prop` and `lzma2_dict_size_to_prop`: the encoder declares the actual dictionary size and the decoder uses the declared window. A 32 MiB-dictionary stream round-trips and declares the correct window to conformant decoders, and Omnizip reads streams written by other encoders at the dictionary size those encoders declared. When you set a 32 MiB dictionary, the encoder now declares the actual size instead of code 40's 4 GiB minus 1. Issue [#890](https://github.com/omnizip/omnizip-rs/issues/890) also inlined hot paths and removed a redundant tree walk, which reduced retired instructions by 3.8% and cycles by 7.1% on a 16 MiB source-tree benchmark while preserving byte-identical output.

## The Brotli decoder rejects truncated streams

The nightly `brotli_decode_no_panic` task reported a timeout on an 11-byte input that declared a 45,057-byte Huffman metablock. When the bitstream ended, zero-filled reads continued to decode empty `dictionary_lookup` transforms indefinitely. Release 0.21.143 rejects consumed bits beyond the input in the metablock header and both command loops, and it pins the exact artifact (`mlen = 45057`) as a regression test. Valid Brotli streams are unaffected. If you decode untrusted Brotli input, malformed streams now fail instead of hanging.

## Reader fixes correct ZIP64 placeholder sizes and pax header values

Release 0.21.144 corrects two defects reported during the tebako backend migration. ZIP64 entries whose local header carries `0xFFFFFFFF` placeholder sizes now take their length from the central directory ([#913](https://github.com/omnizip/omnizip-rs/issues/913)). Pax extended-header values drop the `key=` prefix in both TAR readers, so `path=` provides the entry name and `linkpath=` provides the symlink target ([#914](https://github.com/omnizip/omnizip-rs/issues/914)). The pure-Ruby TAR reader consumes pax extended headers and GNU long names in the same way as the Rust reader ([omnizip#231](https://github.com/omnizip/omnizip/issues/231)). If you read ZIP64 entries with placeholder sizes or pax headers, these fixes affect you.

## The release line also changes the Ruby binding and dependency selection

The Ruby binding receives several changes across the same release line. A pure-Ruby PPMd7 implementation reproduces the engine's container and streams at every order from 1 to 16, so the same input produces the same digest whichever tier runs. Platform gems ship the precompiled engine for eleven targets with native bundles for Ruby 3.2 through 4.1, and the 4.1 bundles now build from the rake-compiler-dock preview2 cross Rubies and the stable 1.13.0 image, with `lutaml` floored at 0.12.48. If you run Ruby 4.1, these changes address the Ruby 4.1.0 final release-day incompatibility recorded in release 0.4.45 and completed in releases 0.4.46 and 0.4.47.

Issue [#917](https://github.com/omnizip/omnizip-rs/issues/917) also moves optional dependencies behind their features. An `lzma`-only build with `default-features = false` now resolves sixteen crates, comprising the crate, `thiserror` and the Secure Hash Algorithm 2 (SHA-2) chain, instead of thirty crates. `flate2` is optional behind the `extraction` feature, and the crypto stack is divided into `crypto`, `crypto-sha1`, `crypto-aes` and `crypto-md5`. The default feature set is unchanged.

## Limitations and compatibility

The `ZipStreamReader<R: Read + Seek>` requires a seekable source, because it parses the central directory by seeking; a non-seekable ZIP stream cannot use this reader. The Zstandard block decoder defaults to an 8 MiB window; a match that requires a larger window fails unless you raise `max_window` through `with_max_window`. The new Ruby 4.1 native bundles build from the rake-compiler-dock preview2 cross Rubies and the stable 1.13.0 image, with `lutaml` floored at 0.12.48. The pure-Ruby PPMd7 implementation reproduces the engine's container and streams at every order from 1 to 16. Brotli changes affect malformed streams only; valid Brotli streams are unaffected. Platform gems ship the precompiled engine for eleven targets with native bundles for Ruby 3.2 through 4.1.

## The releases are available through the following channels

The Rust crate is available at version 0.21.147 on [crates.io](https://crates.io/crates/omnizip), and the cdylib assets are published on the [omnizip-ffi-v0.21.147 release](https://github.com/omnizip/omnizip-rs/releases/tag/omnizip-ffi-v0.21.147). The Ruby gem is available at version 0.4.49, which carries the 0.21.147 engine and binds the cdylib through the `ffi` gem on every Ruby engine; the Python package and the npm package are available at version 0.21.147. You can install any of them from the channels below.

- The Rust crate is installed with `cargo add omnizip`.
- The Ruby gem is installed with `gem install omnizip`.
- The Python package is installed with `pip install omnizip`.
- The JavaScript package is installed with `npm install omnizip`.
- The benchmark data is published on the [benchmarks page](/benchmarks) and in [the codec benchmark reference](/blog/2026-12-21-all-codec-benchmarks).
