<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="mb-14 max-w-3xl">
        <span class="eyebrow">Features · The product case</span>
        <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-5 text-light-text dark:text-dark-text">
          Built around one promise:<br class="hidden sm:block" />
          <span class="gradient-text">same bytes everywhere.</span>
        </h1>
        <p class="text-lg text-light-muted dark:text-dark-muted leading-relaxed">
          Omnizip is a compression and archive engine, not a wrapper around a collection of
          system tools. The same pure-Rust implementation runs behind Rust, Ruby, Python and
          TypeScript, covers codecs, archive containers and legacy Microsoft formats in one
          layer, and treats deterministic output as a contract rather than an accident.
        </p>
        <div class="flex flex-wrap gap-3 mt-6 text-sm">
          <a href="#one-engine" class="feature-jump">One engine</a>
          <a href="#determinism" class="feature-jump">Determinism</a>
          <a href="#formats" class="feature-jump">Formats</a>
          <a href="#safety" class="feature-jump">Safety</a>
          <a href="#streaming" class="feature-jump">Streaming</a>
          <a href="#extraction" class="feature-jump">Extraction</a>
          <a href="#integrity" class="feature-jump">Integrity</a>
          <a href="#platforms" class="feature-jump">Platforms</a>
          <a href="#boundaries" class="feature-jump">Boundaries</a>
          <a href="/compare" class="feature-jump">Compare</a>
          <a href="/use-cases" class="feature-jump">Use cases</a>
          <a href="/migrate" class="feature-jump">Migrate</a>
          <a href="/docs" class="feature-jump">Docs</a>
        </div>
      </div>

      <!-- Feature grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-16">
        <div v-for="pillar in pillars" :key="pillar.title" class="feature-item">
          <div class="feature-icon" :style="{ background: pillar.bg, color: pillar.color }">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="pillar.icon" />
            </svg>
          </div>
          <div>
            <h2 class="font-semibold text-light-text dark:text-dark-text">{{ pillar.title }}</h2>
            <p class="text-sm text-light-muted dark:text-dark-muted mt-1">{{ pillar.description }}</p>
          </div>
        </div>
      </div>

      <!-- One engine -->
      <section id="one-engine" class="feature-section">
        <span class="section-kicker">01 · One engine, four runtimes</span>
        <h2 class="section-title">The same implementation, not four ports</h2>
        <p class="section-lead">
          Every runtime wraps the same Rust engine. A bug fix or format improvement lands in one
          place and reaches every package; code written in one language maps to the same concepts
          and the same output in the others.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Precompiled wrappers</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Rust compiles the crate directly. Ruby ships precompiled platform gems with a
              pure-Ruby fallback; Python builds on the same engine through PyO3 and abi3 wheels;
              TypeScript compiles the engine to WebAssembly. None requires a compiler or a
              system C library at install time.
            </p>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">One vocabulary everywhere</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Archive formats, codecs and extraction share the same names and boundaries across
              runtimes: codecs, archive containers and legacy formats in the normal layer;
              recursive extraction as a separate feature.
            </p>
            <div class="flex flex-wrap gap-3 mt-4 text-sm">
              <a href="/rust" class="text-brand-primary hover:underline">Rust &rarr;</a>
              <a href="/ruby" class="text-brand-primary hover:underline">Ruby &rarr;</a>
              <a href="/python" class="text-brand-primary hover:underline">Python &rarr;</a>
              <a href="/typescript" class="text-brand-primary hover:underline">TypeScript &rarr;</a>
            </div>
          </div>
        </div>
      </section>

      <!-- Determinism -->
      <section id="determinism" class="feature-section">
        <span class="section-kicker">02 · Determinism</span>
        <h2 class="section-title">Same input, same level, same bytes</h2>
        <p class="section-lead">
          Every encoder is byte-deterministic: identical input and level produce identical output
          across runs, machines and Rust versions. No hash-map iteration in encode paths, no
          time-seeded randomness and no thread-dependent block boundaries.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Tested, not assumed</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Every benchmark and encode test asserts a byte-identical double encode and a clean
              round trip. Archive creation is verified byte-stable across runs.
            </p>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Reference-gated</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              A differential CI gate runs the Ruby reference and the Rust engine over shared
              fixtures and blocks a release when the output diverges. Streams are also decoded by
              the reference tools.
            </p>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Built for stable identities</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Content-addressed storage, deduplication and reproducible builds key on compressed
              or plaintext bytes. Deterministic output means an identity does not change when a
              job moves to another machine or another runtime.
            </p>
          </div>
        </div>
      </section>

      <!-- Formats -->
      <section id="formats" class="feature-section">
        <span class="section-kicker">03 · Format breadth</span>
        <h2 class="section-title">Every format in the normal layer</h2>
        <p class="section-lead">
          The omnizip crate has 40 feature-gated modules. Codecs, archive containers and
          Microsoft/legacy formats are top-level modules in one layer, with no vendor-named
          grouping and no separate package to add.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Codecs and containers</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              LZMA/LZMA2/XZ/lzip, Zstandard, Brotli, DEFLATE/Deflate64/libdeflate, bzip2,
              LZ4/LZ4HC, Snappy, PPMd7/PPMd8, ZPAQ, GLZA, FSST, Rice++, FLAC and BLOSC2, alongside
              ZIP, TAR, 7z, RAR4/RAR5, CPIO, ISO 9660, XAR, RPM, OLE, MSI and PAR2.
            </p>
            <a href="/formats" class="inline-flex text-sm font-medium text-brand-primary mt-3 hover:underline">
              Read the format catalog &rarr;
            </a>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Read and write in both directions</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Most formats read and write: CAB, CHM, HLP, LIT, KWAJ, SZDD and OAB are bidirectional,
              ZIP64, TAR, 7z, RAR4/RAR5, CPIO, ISO, XAR, RPM, OLE and PAR2 cover containers and
              parity, while InstallShield cabinet sets and MSI embedded cabinets are read and
              extracted.
            </p>
            <a href="/formats" class="inline-flex text-sm font-medium text-brand-primary mt-3 hover:underline">
              See the read/write matrix &rarr;
            </a>
          </div>
        </div>
      </section>

      <!-- Safety -->
      <section id="safety" class="feature-section">
        <span class="section-kicker">04 · Safety and independence</span>
        <h2 class="section-title">No external tools, no C libraries, no unsafe core</h2>
        <p class="section-lead">
          Omnizip does not shell out to 7z, tar, unzip, unrar, xz or libarchive, and it is not a
          binding over a C compression library. The engine compiles from safe Rust and ships a
          documented minimal boundary where a C ABI is required.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Safe Rust core</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              The omnizip library crate and workspace forbid unsafe code. The omnizip-ffi cdylib
              is the only raw-pointer boundary, where each unsafe block carries its documented
              safety contract for the Ruby binding.
            </p>
            <code class="inline-code">#![forbid(unsafe_code)]</code>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">No system dependencies</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Pure-Rust implementations replace liblzma, zlib, zstd, brotli, bzip2 and libmspack
              dependencies. A trimmed Rust build pulls only the modules it calls.
            </p>
            <code class="inline-code">features = ["lzma"]</code>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Untrusted input</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Decoders are fuzzed and property-tested, extraction caps recursive descent, and
              archive entries are validated before writes escape the destination.
            </p>
          </div>
        </div>
      </section>

      <!-- Streaming -->
      <section id="streaming" class="feature-section">
        <span class="section-kicker">05 · Streaming and memory</span>
        <h2 class="section-title">Bounded memory where the input is not bounded</h2>
        <p class="section-lead">
          Compression libraries often hide a full-input buffer behind a convenient API. Omnizip
          offers streaming paths with explicit memory bounds for large archives and embedded use.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Streaming readers and writers</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              TAR, ZIP, gzip and raw DEFLATE have streaming readers; the gzip writer is
              byte-identical to the one-shot encoder; Zstandard has a block-level streaming
              decoder with a bounded back-reference window; raw DEFLATE supports resumable
              decoder snapshots.
            </p>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Safety caps for recursion</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Recursive extraction caps descent depth so a composite chain such as gzip inside
              gzip inside xz cannot cause unbounded work, and a sub-archive the engine cannot
              parse remains a leaf file instead of being guessed at.
            </p>
          </div>
        </div>
      </section>

      <!-- Extraction -->
      <section id="extraction" class="feature-section">
        <span class="section-kicker">06 · Extraction</span>
        <h2 class="section-title">Recursive extraction is its own feature</h2>
        <p class="section-lead">
          Single-format readers are one thing; walking an installer that contains an archive that
          contains fonts is another. Extraction is a separate feature in every runtime, built on
          the same engine and the same bounded walker.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">One interface, every level</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Detect by content, expand archives in place, select by file list or glob filter,
              and recognize self-extracting CAB and 7-Zip executables. Unparseable sub-archives
              remain files; the walk does not guess.
            </p>
            <a href="/extraction" class="inline-flex text-sm font-medium text-brand-primary mt-3 hover:underline">
              Explore extraction &rarr;
            </a>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Same feature in every runtime</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              Rust: <code>omnizip::extraction</code>. Python: <code>omnizip.extraction</code>.
              TypeScript: the <code>extraction</code> object. Ruby: <code>Omnizip::Extraction</code>
              with a native engine path and pure-Ruby fallback.
            </p>
          </div>
        </div>
      </section>

      <!-- Integrity -->
      <section id="integrity" class="feature-section">
        <span class="section-kicker">07 · Integrity, encryption and recovery</span>
        <h2 class="section-title">Protect, verify and repair</h2>
        <p class="section-lead">
          The engine carries the checksums, ciphers and recovery records that archive formats
          require, implemented in the same safe-Rust core.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Encryption</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              AES-256, 7zAES, ZIP encryption, RAR4/RAR5 password protection, PBKDF2 key derivation
              and HMAC — without linking OpenSSL.
            </p>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Checksums</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              CRC-32, CRC-64-XZ, CRC-64-ECMA, SHA-2 and BLAKE2sp behind one checksum registry.
            </p>
          </div>
          <div class="glass-card p-5">
            <h3 class="font-semibold mb-2 text-light-text dark:text-dark-text">Recovery and tooling</h3>
            <p class="text-sm text-light-muted dark:text-dark-muted">
              PAR2 Reed-Solomon create, verify and repair; structural verification, format
              conversion, compression profiles and the <code>ozip</code> CLI.
            </p>
          </div>
        </div>
      </section>

      <!-- Platforms -->
      <section id="platforms" class="feature-section">
        <span class="section-kicker">08 · Platforms</span>
        <h2 class="section-title">Precompiled where you deploy</h2>
        <p class="section-lead">
          Install without a compiler; the runtime selects the prebuilt engine for its platform.
        </p>
        <div class="glass-card overflow-x-auto">
          <table class="feature-table w-full text-sm">
            <thead>
              <tr>
                <th scope="col" class="text-left">Runtime</th>
                <th scope="col" class="text-left">Package</th>
                <th scope="col" class="text-left">Delivery</th>
                <th scope="col" class="text-left">Fallback</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in platformRows" :key="row.runtime">
                <td class="font-semibold">
                  <a :href="row.href" class="text-brand-primary hover:underline">{{ row.runtime }}</a>
                </td>
                <td class="font-mono">{{ row.pkg }}</td>
                <td>{{ row.delivery }}</td>
                <td>{{ row.fallback }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Boundaries -->
      <section id="boundaries" class="feature-section">
        <span class="section-kicker">09 · Boundaries</span>
        <h2 class="section-title">What we do not claim</h2>
        <p class="section-lead">
          Trust comes from stating limits plainly. These are the boundaries of the current
          release and the published evidence.
        </p>
        <div class="glass-card p-6">
          <ul class="boundary-list">
            <li>
              <strong>Speed against libarchive is not yet measured.</strong> Published benchmarks
              compare codec ratios and directional throughput against reference CLIs on one host;
              archive-level speed and memory comparisons with libarchive are open work.
            </li>
            <li>
              <strong>No cross-platform performance claim.</strong> Platform support is tested on
              Linux, macOS and Windows, but the published timing numbers come from one Apple M1
              Max machine and are directional.
            </li>
            <li>
              <strong>No "more formats than" superlative.</strong> The format list is concrete
              and documented on the <a href="/formats" class="text-brand-primary hover:underline">formats page</a>;
              coverage claims are not used as a substitute for a compatibility matrix.
            </li>
            <li>
              <strong>The FFI boundary has unsafe Rust.</strong> The engine crate is
              <code>#![forbid(unsafe_code)]</code>; the C ABI shim in <code>omnizip-ffi</code> is
              the documented exception where raw pointers cross the FFI boundary.
            </li>
          </ul>
        </div>
      </section>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center mt-16">
        <BaseButton as="a" href="/benchmarks" variant="primary" size="lg">
          Read the benchmarks
        </BaseButton>
        <BaseButton as="a" href="/formats" variant="secondary" size="lg">
          Explore the formats
        </BaseButton>
        <BaseButton as="a" href="/extraction" variant="secondary" size="lg">
          Explore extraction
        </BaseButton>
        <BaseButton as="a" href="/compare" variant="secondary" size="lg">
          Compare the options
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import BaseButton from '../components/atoms/BaseButton.vue'

const pillars = [
  {
    title: 'One engine, four runtimes',
    description: 'The same Rust implementation behind Rust, Ruby, Python and TypeScript, with matching APIs and output.',
    icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    color: '#58bab7',
    bg: 'rgba(88, 186, 183, 0.2)',
  },
  {
    title: 'Deterministic by contract',
    description: 'Same input and level produce byte-identical output across runs, machines and Rust versions.',
    icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
    color: '#f2a764',
    bg: 'rgba(242, 167, 100, 0.2)',
  },
  {
    title: 'One normal format layer',
    description: '40 feature-gated modules covering codecs, archive containers and legacy Microsoft formats.',
    icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4',
    color: '#b274e2',
    bg: 'rgba(178, 116, 226, 0.2)',
  },
  {
    title: 'Pure Rust core',
    description: '#![forbid(unsafe_code)] in the engine; no C libraries, no shelling out to external archive tools.',
    icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
    color: '#c5505c',
    bg: 'rgba(197, 80, 92, 0.2)',
  },
  {
    title: 'Streaming and bounded memory',
    description: 'Streaming readers and writers, bounded decoder windows, resumable decoding and recursion caps.',
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    color: '#58bab7',
    bg: 'rgba(88, 186, 183, 0.2)',
  },
  {
    title: 'Precompiled wrappers',
    description: 'Platform gems, abi3 wheels, WebAssembly and crates.io — no compiler needed at install.',
    icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
    color: '#b274e2',
    bg: 'rgba(178, 116, 226, 0.2)',
  },
]

const platformRows = [
  { runtime: 'Rust', href: '/rust', pkg: 'omnizip', delivery: 'crate on crates.io; feature-gated modules; ozip CLI and omnizip-ffi in the workspace', fallback: 'None needed — native crate' },
  { runtime: 'Ruby', href: '/ruby', pkg: 'omnizip', delivery: 'Precompiled platform gems for Ruby 3.2–4.1 across Linux, macOS and Windows', fallback: 'Pure-Ruby core for JRuby, TruffleRuby and unsupported platforms' },
  { runtime: 'Python', href: '/python', pkg: 'omnizip', delivery: 'abi3 wheels (cp310-abi3) for 15 targets: glibc/musl, macOS universal2, Windows', fallback: 'None — wheel ships the native library' },
  { runtime: 'TypeScript', href: '/typescript', pkg: 'omnizip', delivery: 'Precompiled WebAssembly for browsers and Node.js; no native build step', fallback: 'None — WASM module ships in the package' },
]
</script>

<style scoped>
@reference "../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-purple;
}

.feature-jump {
  @apply px-3 py-1 rounded-full border border-light-border dark:border-dark-border;
  @apply text-light-muted dark:text-dark-muted hover:text-brand-primary hover:border-brand-primary transition-colors;
}

.feature-item {
  @apply flex gap-3 p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.feature-icon {
  @apply shrink-0 w-8 h-8 rounded-lg;
  @apply flex items-center justify-center;
}

.feature-section {
  @apply mb-16 scroll-mt-24;
}

.section-kicker {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-teal;
}

.section-title {
  @apply text-2xl font-bold mt-2 mb-3 text-light-text dark:text-dark-text;
}

.section-lead {
  @apply text-light-muted dark:text-dark-muted mb-6 max-w-3xl leading-relaxed;
}

.inline-code {
  @apply mt-3 block text-xs px-2 py-1 rounded;
  @apply bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text;
}

.boundary-list {
  @apply list-disc pl-5 space-y-3 text-sm text-light-muted dark:text-dark-muted leading-relaxed;
}

.feature-table {
  border-collapse: collapse;
}

.feature-table th {
  @apply px-4 py-3 text-xs font-mono font-semibold uppercase tracking-widest text-light-muted dark:text-dark-muted;
  border-bottom: 1px solid var(--color-light-border);
}

.feature-table td {
  @apply px-4 py-3 align-top;
  border-bottom: 1px solid rgba(128, 128, 128, 0.18);
}

.feature-table tbody tr:last-child td {
  border-bottom: 0;
}

:global(.dark) .feature-table th {
  border-bottom-color: var(--color-dark-border);
}
</style>
