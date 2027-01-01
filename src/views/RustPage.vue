<template>
  <div class="rust-page">
    <!-- ============ Hero ============ -->
    <section class="hero section-padding relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-accent-purple/5 via-transparent to-accent-teal/5" />

      <div class="container-narrow relative z-10">
        <div class="text-center">
          <span class="eyebrow">Rust runtime &middot; The engine</span>
          <h1 class="text-4xl sm:text-5xl md:text-6xl font-bold mt-4 mb-4 text-light-text dark:text-dark-text">
            <span class="font-mono">omnizip-rs</span>
          </h1>
          <p class="text-xl sm:text-2xl mb-4 text-light-text dark:text-dark-text">
            <span class="gradient-text">Every codec. Every format.</span> Pure Rust. Zero unsafe.
          </p>
          <p class="text-lg text-light-muted dark:text-dark-muted max-w-2xl mx-auto mb-10">
            One crate on crates.io &mdash; <span class="font-mono text-base">omnizip</span> 0.21.164
            &mdash; with 40 feature-gated modules: the codec family ported line by line from the
            Ruby reference, the archive formats including CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB
            and InstallShield, and recursive extraction
            (<span class="font-mono text-base">omnizip::extraction</span>), plus the
            <span class="font-mono text-base">ozip</span> CLI and
            <span class="font-mono text-base">omnizip-ffi</span> cdylib &mdash; verified
            byte-identical against the Ruby reference and the reference tools on every release.
            This is the same crate that powers the Ruby gem, Python wheel and TypeScript package.
          </p>
          <p class="mt-3 text-sm text-light-muted dark:text-dark-muted">
            <a href="/formats" class="text-brand-primary hover:underline">Format catalog &rarr;</a>
            &middot;
            <a href="/extraction" class="text-brand-primary hover:underline">Recursive extraction &rarr;</a>
            &middot;
            <a href="/features" class="text-brand-primary hover:underline">All features &rarr;</a>
          </p>

          <!-- Signature: the compression strip — hydrates as a RustStrip island
               (client:visible) passed in by src/pages/rust.astro. -->
          <slot name="strip" />

          <div class="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <BaseButton as="a" :href="config.github.rust" target="_blank" rel="noopener" variant="primary" size="lg">
              View on GitHub
            </BaseButton>
            <BaseButton as="a" href="/blog/2026-12-31-brotli-large-window-wasm-lzma" variant="secondary" size="lg">
              Recent release
            </BaseButton>
            <BaseButton as="a" :href="config.crates.index" target="_blank" rel="noopener" variant="ghost" size="lg">
              crates.io
            </BaseButton>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ Stat band ============ -->
    <section class="section-padding !pt-0">
      <div class="container-narrow">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div v-for="stat in stats" :key="stat.label" class="stat-card">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ The verification story ============ -->
    <section class="section-padding bg-light-surface dark:bg-dark-surface">
      <div class="container-wide">
        <div class="text-center mb-12">
          <span class="eyebrow">How it was built</span>
          <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Ported from Ruby. Proven in CI.
          </h2>
          <p class="text-light-muted dark:text-dark-muted max-w-2xl mx-auto">
            Ruby is too slow for production codecs, but the algorithms were already
            correct and tested. Rust adds the speed without re-deriving a single bit
            of the math.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div v-for="(step, i) in pipeline" :key="step.title" class="pipeline-card glass-card p-6 relative">
            <div class="step-marker font-mono text-sm mb-3">{{ step.marker }}</div>
            <h3 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">{{ step.title }}</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">{{ step.description }}</p>
            <svg v-if="i < pipeline.length - 1" class="pipeline-arrow hidden md:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </div>
        </div>

        <div class="glass-card p-6 mt-6 text-sm text-light-muted dark:text-dark-muted text-center">
          <span class="font-mono text-brand-primary">release blocker:</span>
          a divergence between the Ruby and Rust output on any fixture under
          <span class="font-mono">omnizip/spec/fixtures/</span> fails the release.
        </div>
      </div>
    </section>

    <!-- ============ Crate family ============ -->
    <section class="section-padding">
      <div class="container-wide">
        <div class="text-center mb-12">
          <span class="eyebrow">The crate</span>
          <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            One crate, every module
          </h2>
          <p class="text-light-muted dark:text-dark-muted max-w-2xl mx-auto">
            The whole engine is one published crate, <span class="font-mono text-sm">omnizip</span>
            0.21.164 &mdash; 40 modules, each a Cargo feature. The default feature set is everything;
            trim the build with <span class="font-mono text-sm">default-features = false</span> and
            just the modules you need. Every dependency is optional behind the feature that calls
            it, so a trimmed build carries nothing it does not use &mdash; <span class="font-mono text-sm">features = ["lzma"]</span>
            resolves sixteen crates: the crate, <span class="font-mono text-sm">thiserror</span> and the sha2 chain. The <span class="font-mono text-sm">ozip</span> CLI,
            <span class="font-mono text-sm">omnizip-ffi</span> cdylib and the test harnesses are the
            unpublished workspace members. Dual licensed MIT OR Apache-2.0.
          </p>
        </div>

        <div v-for="group in crateGroups" :key="group.name" class="mb-10">
          <div class="flex items-center gap-4 mb-4">
            <h3 class="text-xl font-bold whitespace-nowrap text-light-text dark:text-dark-text">{{ group.name }}</h3>
            <div class="h-px flex-grow bg-light-border dark:bg-dark-border" />
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <a
              v-for="crate in group.crates"
              :key="crate.name"
              :href="'https://docs.rs/omnizip/latest/omnizip/' + crate.name + '/'"
              target="_blank"
              rel="noopener"
              class="crate-card glass-card p-5 block group"
            >
              <div class="flex items-center justify-between mb-2">
                <span class="font-mono font-semibold text-accent-purple dark:text-accent-purple">omnizip::{{ crate.name }}</span>
                <svg class="w-4 h-4 text-light-muted dark:text-dark-muted opacity-0 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
              <p class="text-sm text-light-muted dark:text-dark-muted leading-snug">{{ crate.description }}</p>
              <div class="mt-3 flex flex-wrap gap-1.5">
                <FormatBadge v-for="f in crate.formats" :key="f" :format="f" size="sm" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ Architecture ============ -->
    <section class="section-padding bg-light-surface dark:bg-dark-surface">
      <div class="container-wide">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span class="eyebrow">Architecture</span>
            <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-6 text-light-text dark:text-dark-text">
              One trait. One registry. No coupling.
            </h2>
            <ul class="space-y-4">
              <li v-for="point in architecturePoints" :key="point.title" class="flex gap-3">
                <div class="arch-check shrink-0 mt-0.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 class="font-semibold text-light-text dark:text-dark-text">{{ point.title }}</h3>
                  <p class="text-sm text-light-muted dark:text-dark-muted">{{ point.description }}</p>
                </div>
              </li>
            </ul>
          </div>
          <slot name="arch-code" />
        </div>
      </div>
    </section>

    <!-- ============ Guarantees ============ -->
    <section class="section-padding">
      <div class="container-wide">
        <div class="text-center mb-12">
          <span class="eyebrow">Non-negotiable</span>
          <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Guarantees every crate keeps
          </h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div v-for="g in guarantees" :key="g.title" class="glass-card p-6">
            <div class="guarantee-icon mb-4">{{ g.icon }}</div>
            <h3 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">{{ g.title }}</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">{{ g.description }}</p>
            <code v-if="g.code" class="guarantee-code mt-3 inline-block font-mono text-xs">{{ g.code }}</code>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ ozip CLI ============ -->
    <section class="section-padding">
      <div class="container-wide">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span class="eyebrow">The CLI</span>
            <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-6 text-light-text dark:text-dark-text">
              <span class="font-mono">ozip</span>: one binary, every format
            </h2>
            <ul class="space-y-4">
              <li v-for="point in ozipPoints" :key="point.title" class="flex gap-3">
                <div class="arch-check shrink-0 mt-0.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 class="font-semibold text-light-text dark:text-dark-text">{{ point.title }}</h3>
                  <p class="text-sm text-light-muted dark:text-dark-muted">{{ point.description }}</p>
                </div>
              </li>
            </ul>
            <p class="mt-6 text-sm text-light-muted dark:text-dark-muted">
              Build it from the repository:
              <span class="font-mono text-brand-primary">cargo build --release -p ozip</span>
            </p>
          </div>
          <slot name="ozip-code" />
        </div>
      </div>
    </section>

    <!-- ============ Why not a focused crate ============ -->
    <section class="section-padding">
      <div class="container-narrow">
        <div class="glass-card p-6">
          <h2 class="text-2xl font-bold mb-3 text-light-text dark:text-dark-text">
            Why not a focused crate?
          </h2>
          <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
            Crates such as zip2, sevenz-rust2, libarchive-pure and hivepack are good choices when
            one container or a narrow dependency tree is the goal. Omnizip's difference is the
            combination: codecs, containers, legacy Microsoft formats and recursive extraction in
            one feature-gated crate, frozen determinism vectors, and the same engine behind the
            Ruby, Python and TypeScript packages.
          </p>
        </div>
      </div>
    </section>

    <!-- ============ Benchmarks teaser ============ -->
    <section class="section-padding bg-light-surface dark:bg-dark-surface">
      <div class="container-narrow">
        <div class="text-center mb-10">
          <span class="eyebrow">Measured, not promised</span>
          <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Calgary: ratios at reference parity
          </h2>
          <p class="text-light-muted dark:text-dark-muted max-w-2xl mx-auto">
            The 18-file Calgary corpus (3,251,493 bytes), concatenated into one stream and compressed
            with <span class="font-mono text-sm">omnizip-bench</span> against the reference CLIs on the
            same machine, single thread, release build. Ratios are measured against reference CLIs;
            archive-level speed against libarchive and peak-memory benchmarks are not yet published.
            Every case also asserts a byte-identical double-encode and a clean round trip.
          </p>
          <p class="mt-4">
            <a href="/benchmarks" class="text-brand-primary font-medium hover:underline">
              All codecs vs the reference tools — full tables, speeds and caveats &rarr;
            </a>
          </p>
        </div>

        <div class="glass-card overflow-x-auto">
          <table class="bench-table w-full">
            <thead>
              <tr>
                <th scope="col" class="text-left">Codec</th>
                <th scope="col" class="text-right">Level</th>
                <th scope="col" class="text-right">omnizip-rs</th>
                <th scope="col" class="text-right">Reference</th>
                <th scope="col" class="text-right">Reference ratio</th>
                <th scope="col" class="text-right">Delta</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in benchHighlights" :key="row.codec + row.level">
                <td class="font-mono">{{ row.codec }}</td>
                <td class="text-right font-mono">{{ row.level }}</td>
                <td class="text-right font-mono">{{ row.ratio }}</td>
                <td class="text-right font-mono">{{ row.reference }}</td>
                <td class="text-right font-mono">{{ row.referenceRatio }}</td>
                <td class="text-right font-mono">{{ row.delta }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="text-center text-sm text-light-muted dark:text-dark-muted mt-4">
          Reference CLIs: xz 5.8.4 &middot; zstd 1.6.0 &middot; brotli 1.2.1 &middot; gzip 428 &middot; bzip2 1.0.8 &middot; lz4 1.11.1.
          Ratios and byte counts are exact; timings are directional.
        </p>

        <p class="text-center mt-6">
          <a href="/blog/2026-12-21-all-codec-benchmarks" class="text-brand-primary font-medium hover:underline">
            Benchmarks: every codec against the reference tools &rarr;
          </a>
        </p>
        <p class="text-center mt-2">
          <a href="/blog/2026-12-24-codecs-reach-parity#the-gzip-encoder-and-zstandard-decoder-operate-within-bounded-memory" class="text-light-muted dark:text-dark-muted text-sm hover:underline">
            Streaming readers and bounded-memory compression &rarr;
          </a>
        </p>
        <p class="text-center mt-2">
          <a href="/blog/2026-12-24-codecs-reach-parity#the-flac-encoder-has-been-measured-against-libflac" class="text-light-muted dark:text-dark-muted text-sm hover:underline">
            FLAC encoding and decoding: 0.5031 ratio, 22.8 / 127.8 MiB/s &rarr;
          </a>
        </p>
        <p class="text-center mt-2">
          <a href="/blog/2026-12-24-codecs-reach-parity#deflate64-creation-matches-7-zip-2600-output-on-the-measured-corpus" class="text-light-muted dark:text-dark-muted text-sm hover:underline">
            Deflate64 creation, resumable DEFLATE decoding and streaming readers &rarr;
          </a>
        </p>
        <p class="text-center mt-2">
          <a href="/blog/2026-08-23-omnizip-rs-announcement" class="text-sm text-light-muted dark:text-dark-muted hover:underline">
            The omnizip crate: 40 feature-gated modules, zero unsafe code &rarr;
          </a>
        </p>
      </div>
    </section>

    <!-- ============ Usage ============ -->
    <section class="section-padding">
      <div class="container-narrow">
        <div class="text-center mb-10">
          <span class="eyebrow">Get started</span>
          <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Minutes to first byte
          </h2>
        </div>
        <slot name="cargo-code" />
        <div class="h-4" />
        <slot name="usage-code" />

        <div class="flex flex-col sm:flex-row gap-4 justify-center mt-12">
          <BaseButton as="a" :href="config.docsrs.omnizip" target="_blank" rel="noopener" variant="primary" size="lg">
            API docs on docs.rs
          </BaseButton>
          <BaseButton as="a" :href="config.github.rust" target="_blank" rel="noopener" variant="secondary" size="lg">
            View on GitHub
          </BaseButton>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import BaseButton from '../components/atoms/BaseButton.vue'
import FormatBadge from '../components/atoms/FormatBadge.vue'
import config from '../config'

const stats = [
  { value: '40', label: 'modules in one crate' },
  { value: '0', label: 'unsafe blocks in the engine' },
  { value: '100%', label: 'byte-deterministic encoders' },
  { value: 'v0.21.164', label: 'live on crates.io' },
  { value: '565k+', label: 'crate downloads' },
  { value: 'MIT/Apache', label: 'dual licensed' },
]

const pipeline = [
  {
    marker: 'ref',
    title: 'The Ruby reference',
    description: 'omnizip ships pure-Ruby LZMA, ZSTD, Brotli and friends — readable OOP, algorithmically correct, covered by thousands of specs. It is the authoritative source for every port.',
  },
  {
    marker: 'port',
    title: 'Line-by-line Rust port',
    description: 'Every Rust module translates its Ruby file directly, keeping method names and structure. Range-coder arithmetic gets explicit u32/u64 carry handling; nothing is re-derived.',
  },
  {
    marker: 'gate',
    title: 'Differential CI gate',
    description: 'CI clones the Ruby repo at a pinned ref, runs both implementations over the shared fixture corpus, and asserts byte-identical output. Divergence blocks the release.',
  },
]

const crateGroups = [
  {
    name: 'Codecs',
    crates: [
      { name: 'lzma', description: 'LZMA / LZMA2 / XZ / lzip encoder + decoder, ported from the Ruby reference.', formats: ['.xz', '.lzma', '.lz'] },
      { name: 'zstd', description: 'Zstandard frames with FSE, Huffman, sequences, pre-split adaptive blocks and dictionary support, plus a block-level streaming decoder with a bounded back-reference window.', formats: ['.zst'] },
      { name: 'brotli', description: 'From-spec RFC 7932 implementation with the full quality 0-11 range and large-window (WBITS 25-30) encoding.', formats: ['.br'] },
      { name: 'deflate', description: 'DEFLATE (RFC 1951) with zlib / gzip / raw output formats, resumable decoder snapshots, streaming readers and a streaming gzip writer byte-identical to the one-shot encoder.', formats: ['zlib', 'gzip', 'raw'] },
      { name: 'deflate64', description: 'Extended DEFLATE with a true 64 KB window for ZIP method 9, with adaptive-block optimal parsing at 7-Zip parity.', formats: ['ZIP m9'] },
      { name: 'libdeflate', description: 'In-house libdeflate-compatible DEFLATE with adaptive blocks and per-block minimum match length, within 0.005% of the reference.', formats: ['deflate'] },
      { name: 'bzip2', description: 'BWT + MTF + RLE + Huffman, the classic block sorter in safe Rust.', formats: ['.bz2'] },
      { name: 'lz4', description: 'LZ4 block + frame formats, fast and HC variants.', formats: ['.lz4'] },
      { name: 'snappy', description: 'From-spec Snappy, the fixed-parameter format done exactly.', formats: ['snappy'] },
      { name: 'ppmd', description: 'PPMd7 + PPMd8 prediction by partial matching with user-tunable memory budgets.', formats: ['PPMd7', 'PPMd8'] },
      { name: 'zpaq', description: 'ZPAQ context mixing with a 7-model portfolio — the archival ratio ceiling.', formats: ['.zpaq'] },
      { name: 'glza', description: 'GLZA grammar-based compression: it learns a grammar for the input, then emits it.', formats: ['GLZA'] },
      { name: 'fsst', description: 'FSST — Fast Static Symbol Table, string preprocessing built for text and CSV.', formats: ['FSST'] },
      { name: 'ricepp', description: 'Rice++ for integer-pixel data: FITS images and sensor streams.', formats: ['ricepp'] },
      { name: 'flac', description: 'Lossless audio: windowed LPC prediction with Rice coding, right/side stereo layout, 0.5031 Calgary ratio at 22.8 MiB/s encode / 127.8 MiB/s decode.', formats: ['.flac'] },
      { name: 'blosc', description: 'BLOSC2 multi-codec container — byte/bit shuffle plus LZ4 for scientific arrays.', formats: ['BLOSC2'] },
    ],
  },
  {
    name: 'Archive containers',
    crates: [
      { name: 'archive_core', description: 'The ArchiveReader/ArchiveWriter traits, Entry model, format sniffing, and the extraction security boundary.', formats: ['core'] },
      { name: 'zip', description: 'ZIP with ZIP64 — verified past 4 GiB and 65,535 entries.', formats: ['ZIP rw'] },
      { name: 'tar', description: 'TAR with POSIX/pax extensions, deterministic creation, streaming reader with entry data offsets.', formats: ['TAR rw'] },
      { name: 'sevenzip', description: '7z with the full coder mapping, solid archives and 7zAES.', formats: ['7z rw'] },
      { name: 'rar', description: 'RAR5 read/write with AES-256, encrypted headers, multi-volume; RAR4 read with LZSS, PPMd and VM filters.', formats: ['RAR5 rw', 'RAR4 r'] },
      { name: 'iso', description: 'ISO 9660 dual-tree writer — Rock Ridge and Joliet, full metadata in both trees.', formats: ['ISO rw'] },
      { name: 'xar', description: 'XAR packages with XML TOC and per-file checksums.', formats: ['XAR r'] },
      { name: 'cpio', description: 'cpio (newc/CRC) — and the payload container inside RPMs.', formats: ['cpio rw'] },
      { name: 'rpm', description: 'RPM read/write with payloads over our codecs.', formats: ['RPM rw'] },
      { name: 'par2', description: 'PAR2 parity volumes — Reed-Solomon verification and repair.', formats: ['PAR2 rw'] },
      { name: 'ole', description: 'OLE compound documents — the substrate for MSI and legacy Office formats.', formats: ['OLE rw'] },
    ],
  },
  {
    name: 'Formats',
    crates: [
      { name: 'cab', description: 'CAB archives with none, LZSS, MSZIP, LZX and Quantum compression, multi-part sets, embedded search, modification and repair.', formats: ['CAB rw'] },
      { name: 'chm', description: 'Compiled HTML Help reader and writer.', formats: ['CHM rw'] },
      { name: 'hlp', description: 'WinHelp and QuickHelp readers and writers.', formats: ['HLP rw'] },
      { name: 'lit', description: 'LIT eBook reader and writer.', formats: ['LIT rw'] },
      { name: 'kwaj', description: 'KWAJ single-file compressed format reader and writer.', formats: ['KWAJ rw'] },
      { name: 'szdd', description: 'SZDD single-file compressed format reader and writer.', formats: ['SZDD rw'] },
      { name: 'oab', description: 'Offline Address Book decompression and incremental patches.', formats: ['OAB rw'] },
      { name: 'installshield', description: 'InstallShield 5+ cabinet-set header, volumes and extraction.', formats: ['InstallShield r'] },
    ],
  },
  {
    name: 'Extraction',
    crates: [
      { name: 'extraction', description: 'Recursive archive extraction over zip, tar, gzip, xz, cpio, rpm, xar, OLE, CAB and 7z.', formats: ['ZIP', '7z', 'TAR', 'CAB'] },
    ],
  },
  {
    name: 'Infrastructure',
    crates: [
      { name: 'codecs', description: 'The shared Codec trait, CodecRegistry, CompressionLevel and error types.', formats: ['trait'] },
      { name: 'filters', description: 'BCJ executable-code filters (x86, ARM, ARM64, PPC, SPARC, IA-64) and delta.', formats: ['BCJ', 'delta'] },
      { name: 'checksum', description: 'CRC-32, CRC-64-XZ and CRC-64-ECMA checksums behind one registry.', formats: ['CRC32', 'CRC64'] },
      { name: 'crypto', description: 'Pure-Rust AES, SHA-2, HMAC, PBKDF2, BLAKE2sp — the crypto the encrypted formats need.', formats: ['crypto'] },
    ],
  },
]

const architecturePoints = [
  {
    title: 'Codec trait, one contract',
    description: 'compress(level) covers the 90% case; compress_with_options(...) exposes per-codec tunables with real types, no type-erased &dyn Any escape hatch.',
  },
  {
    title: 'Registry dispatch, open for extension',
    description: 'Adding a codec is one new module, one Cargo feature and one register() call. Dispatch code never changes — the open/closed principle applied to codecs.',
  },
  {
    title: 'Strict downward layers',
    description: 'Codec modules depend on the codecs module only and never reach into each other. Consumers pick codecs via the registry, never codec internals.',
  },
  {
    title: 'Shared utilities, not copy-paste',
    description: 'The binary arithmetic coder and FNV-1a/DJB2 hashes live in the codecs module and are reused by every codec that needs them.',
  },
]


const guarantees = [
  {
    icon: '🛡️',
    title: 'No unsafe in the engine crate',
    description: '#![forbid(unsafe_code)] is set workspace-wide and the omnizip library crate has zero unsafe blocks. The documented exception is the C ABI shim in omnizip-ffi, where every raw-pointer block carries its safety contract.',
    code: '#![forbid(unsafe_code)]',
  },
  {
    icon: '🔁',
    title: 'Byte-identical determinism',
    description: 'Same input + same level = the same output on every run, every machine, every Rust version. No hash-map iteration in encode paths, no time-seeded randomness. Content-addressed storage depends on it — and gets it.',
    code: 'assert_eq!(encode(x), encode(x))',
  },
  {
    icon: '🚫',
    title: 'No C compression dependencies',
    description: 'Not a binding layer over liblzma, zlib, zstd, brotli or libmspack. Modules compile from pure Rust on stable, and a trimmed build pulls only the modules its features call.',
    code: 'default-features = false',
  },
]

const benchHighlights = [
  { codec: 'lzma (xz)', level: '9', ratio: '0.2620', reference: 'xz -9e', referenceRatio: '0.2616', delta: '+0.14%' },
  { codec: 'zstd', level: '19', ratio: '0.2744', reference: 'zstd -19', referenceRatio: '0.2745', delta: '−0.04%' },
  { codec: 'bzip2', level: '9', ratio: '0.2738', reference: 'bzip2 -9', referenceRatio: '0.2737', delta: '+0.03%' },
  { codec: 'deflate', level: '9', ratio: '0.3254', reference: 'gzip -9', referenceRatio: '0.3256', delta: '−0.04%' },
  { codec: 'brotli', level: '11', ratio: '0.2649', reference: 'brotli -q 11', referenceRatio: '0.2649', delta: '−0.02%' },
  { codec: 'deflate64', level: '9', ratio: '0.3013', reference: '7zz Deflate64 -9', referenceRatio: '0.3011', delta: '+0.05%' },
  { codec: 'flac', level: '5', ratio: '0.5031', reference: 'flac -5', referenceRatio: '0.5138', delta: '−2.08%' },
  { codec: 'lz4hc', level: '9', ratio: '0.3812', reference: 'lz4 -9', referenceRatio: '0.3811', delta: '+0.008%' },
]

const ozipPoints = [
  {
    title: 'Codecs first-class',
    description: 'xz, zstd, gzip, bzip2, lzip and lzma-alone as single-file compressors — gzip(1)-style flags, stdin/stdout, level ranges from the registry.',
  },
  {
    title: 'Archives, auto-detected',
    description: 'c / x / t / l / verify / convert / metadata over tar (and every compressed tar), ZIP, cpio, 7z, RPM, ISO, RAR5 — plus RAR4 and XAR read. Format by extension or -f.',
  },
  {
    title: 'Deterministic by default',
    description: 'Same tree + same options ⇒ byte-identical archives across runs and machines. Timestamps normalized, ordering fixed.',
  },
  {
    title: 'Passwords and volumes',
    description: '-p for 7z encrypted streams/headers and RAR4/RAR5, --volume to split 7z output into parts, --threads for byte-identical parallel ZIP.',
  },
  {
    title: 'Recover and repair',
    description: 'PAR2 parity sets (create / verify / repair), RAR repair audit, structural archive verification, named compression profiles.',
  },
]



</script>

<style scoped>
@reference "../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-purple;
}

.stat-card {
  @apply text-center p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.stat-value {
  @apply text-2xl font-bold text-accent-purple;
}

.stat-label {
  @apply text-sm text-light-muted dark:text-dark-muted;
}


/* Pipeline */
.pipeline-card:hover {
  @apply border-accent-purple/40;
}

.step-marker {
  @apply inline-block px-2 py-1 rounded;
  @apply bg-accent-purple/10 text-accent-purple;
}

.pipeline-arrow {
  @apply absolute top-1/2 -right-5 w-6 h-6 -translate-y-1/2;
  @apply text-light-muted dark:text-dark-muted;
}

/* Crates */
.crate-card {
  transition: transform 200ms ease, border-color 200ms ease;
}

.crate-card:hover {
  transform: translateY(-2px);
  @apply border-accent-purple/40;
}

/* Architecture */
.arch-check {
  @apply w-6 h-6 rounded-full;
  @apply bg-accent-purple/20 text-accent-purple;
  @apply flex items-center justify-center;
}

/* Guarantees */
.guarantee-icon {
  @apply w-12 h-12 rounded-xl;
  @apply bg-accent-purple/10;
  @apply flex items-center justify-center text-2xl;
}

.guarantee-code {
  @apply px-2 py-1 rounded bg-light-bg dark:bg-dark-bg;
  @apply text-brand-primary;
}

/* Bench table */
.bench-table {
  @apply text-sm;
}

.bench-table th {
  @apply px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider;
  @apply text-light-muted dark:text-dark-muted;
  @apply border-b border-light-border dark:border-dark-border;
}

.bench-table td {
  @apply px-4 py-3;
  @apply border-b border-light-border/50 dark:border-dark-border/50;
  @apply text-light-text dark:text-dark-text;
}

.bench-table tbody tr:last-child td {
  @apply border-b-0;
}
</style>
