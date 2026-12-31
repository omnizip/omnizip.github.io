<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.15fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">Ruby runtime · omnizip gem</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Ruby
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            The Ruby binding to the same deterministic Rust engine behind Rust, Python and
            TypeScript. Platform gems ship the engine precompiled for MRI, while the pure-Ruby
            core remains the fallback for JRuby, TruffleRuby and platforms without a native
            build. Codecs, archive formats (<code class="font-mono">Omnizip::Formats</code>),
            extraction (<code class="font-mono">Omnizip::Extraction</code>) and archives share
            one gem and one namespace.
          </p>
          <div class="flex flex-wrap gap-3 mt-5 text-sm">
            <a href="/formats" class="text-brand-primary hover:underline">Formats &rarr;</a>
            <a href="/extraction" class="text-brand-primary hover:underline">Extraction &rarr;</a>
            <a href="/features" class="text-brand-primary hover:underline">Features &rarr;</a>
            <a href="/benchmarks" class="text-brand-primary hover:underline">Benchmarks &rarr;</a>
          </div>
        </div>
        <div class="sig-wall" aria-label="File signature magic numbers of supported formats">
          <MagicPlate label="7z" :tokens="['37','7A','BC','AF','27','1C']" />
          <MagicPlate label="ZIP" :tokens="['50','4B','03','04']" />
          <MagicPlate label="RAR" :tokens="['52','61','72','21']" />
          <MagicPlate label="XZ" :tokens="['FD','37','7A','58','5A']" />
          <MagicPlate label="GZIP" :tokens="['1F','8B']" />
          <MagicPlate label="BZIP2" :tokens="['42','5A','68']" />
          <MagicPlate label="RPM" :tokens="['ED','AB','EE','DB']" />
          <MagicPlate label="XAR" :tokens="['78','61','72','21']" />
          <MagicPlate label="OLE" :tokens="['D0','CF','11','E0']" />
          <MagicPlate label="CPIO" :tokens="['30','37','30','37']" />
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div class="stat-card">
          <div class="stat-value">40</div>
          <div class="stat-label">Engine modules behind the gem</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">3.2–4.1</div>
          <div class="stat-label">Prebuilt Ruby versions</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">2</div>
          <div class="stat-label">Tiers: Rust engine + pure Ruby</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">0</div>
          <div class="stat-label">Install-time compiler required</div>
        </div>
      </div>

      <!-- Features -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Key Features
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="feature in features" :key="feature.title" class="feature-item">
            <div class="feature-icon">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h3 class="font-semibold text-light-text dark:text-dark-text">
                {{ feature.title }}
              </h3>
              <p class="text-sm text-light-muted dark:text-dark-muted">
                {{ feature.description }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Archive Formats -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Formats and containers
        </h2>
        <div class="glass-card p-6">
          <div class="flex flex-wrap gap-2">
            <FormatBadge format="7z" variant="rw" tooltip="Solid compression, multi-volume, AES-256" />
            <FormatBadge format="ZIP" variant="rw" tooltip="ZIP64, WinZip AES encryption" />
            <FormatBadge format="RAR4" variant="rw" tooltip="Read all, write STORE/FASTEST/NORMAL" />
            <FormatBadge format="RAR5" variant="rw" tooltip="Read/write, multi-volume, solid, AES-256, PAR2 recovery" />
            <FormatBadge format="TAR" variant="rw" tooltip="POSIX extensions" />
            <FormatBadge format="ISO" variant="rw" tooltip="Rock Ridge, Joliet" />
            <FormatBadge format="XAR" variant="rw" tooltip="XML TOC, gzip/bzip2/lzma, macOS .pkg" />
            <FormatBadge format="CPIO" variant="rw" tooltip="newc, CRC formats" />
            <FormatBadge format="RPM" variant="rw" tooltip="Metadata extraction, gzip/bzip2/xz/zstd payloads" />
            <FormatBadge format="OLE" variant="rw" tooltip="Compound documents: .doc, .xls, .ppt, .msi" />
            <FormatBadge format="MSI" variant="read" tooltip="Extract files from embedded cabinets" />
            <FormatBadge format="XZ" variant="rw" tooltip="LZMA2, CRC32/64/SHA256" />
            <FormatBadge format="LZIP" variant="rw" />
            <FormatBadge format="GZIP" variant="rw" />
            <FormatBadge format="BZIP2" variant="rw" />
            <FormatBadge format="PAR2" variant="rw" tooltip="Reed-Solomon error correction" />
            <FormatBadge format="CAB" variant="rw" tooltip="Cabinet archive — Omnizip::Formats" />
            <FormatBadge format="CHM" variant="rw" tooltip="Compiled HTML Help — Omnizip::Formats" />
            <FormatBadge format="SZDD" variant="rw" tooltip="Single-file LZSS — Omnizip::Formats" />
            <FormatBadge format="KWAJ" variant="rw" tooltip="Setup packages — Omnizip::Formats" />
            <FormatBadge format="HLP" variant="rw" tooltip="QuickHelp & WinHelp — Omnizip::Formats" />
            <FormatBadge format="LIT" variant="rw" tooltip="LIT eBook — Omnizip::Formats" />
            <FormatBadge format="OAB" variant="rw" tooltip="Offline Address Book — Omnizip::Formats" />
            <FormatBadge format="InstallShield" variant="read" tooltip="InstallShield 5+ cabinet sets — Omnizip::Formats" />
          </div>
          <p class="text-sm text-light-muted dark:text-dark-muted mt-4">
            See <a href="/formats" class="text-brand-primary hover:underline">the format catalog</a>
            for cross-runtime read/write details and
            <a href="/extraction" class="text-brand-primary hover:underline">extraction</a>
            for the separate recursive feature.
          </p>
        </div>
      </div>

      <!-- Compression Algorithms -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Compression algorithms
        </h2>
        <div class="glass-card p-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div v-for="algo in algorithms" :key="algo.name" class="text-center">
              <div class="font-mono font-semibold text-brand-primary">{{ algo.name }}</div>
              <div class="text-xs text-light-muted dark:text-dark-muted">{{ algo.desc }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Preprocessing Filters -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Preprocessing filters
        </h2>
        <div class="glass-card p-6">
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="f in filters" :key="f" :format="f" />
          </div>
        </div>
      </div>

      <!-- Code Example -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Usage examples
        </h2>
        <!-- The usage example hydrates as a CodeBlock island (client:visible)
             passed in by src/pages/ruby.astro. -->
        <slot name="code" />
      </div>

      <!-- Why not stdlib -->
      <div class="glass-card p-6 mb-16">
        <h2 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
          Why not Ruby's zlib or rubyzip?
        </h2>
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
          Ruby's standard library covers zlib/gzip, and rubyzip covers ZIP. Those are fine when
          ZIP or gzip is the whole task. Omnizip adds a precompiled Rust engine, LZMA/Zstd/Brotli
          and the other codecs, archive containers, legacy Microsoft formats with writers,
          recursive extraction and deterministic output under one gem — with the pure-Ruby core
          as the fallback on JRuby and TruffleRuby.
        </p>
      </div>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <BaseButton as="a" :href="config.github.omnizip" target="_blank" rel="noopener" variant="primary" size="lg">
          View on GitHub
        </BaseButton>
        <BaseButton as="a" :href="config.rubygems.omnizip" target="_blank" rel="noopener" variant="secondary" size="lg">
          Install from RubyGems
        </BaseButton>
        <BaseButton as="a" href="/features" variant="secondary" size="lg">
          All features
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import FormatBadge from '../components/atoms/FormatBadge.vue'
import BaseButton from '../components/atoms/BaseButton.vue'
import MagicPlate from '../components/molecules/MagicPlate.vue'
import config from '../config'

const features = [
  { title: 'One engine with Rust, Python, TypeScript', description: 'The gem wraps the same Rust engine as the other runtimes. Same formats, same algorithms and byte-identical output; Ruby keeps its own idiomatic API.' },
  { title: 'Prebuilt Rust engine', description: 'Platform gems ship the engine for Ruby 3.2–4.1 with zero compilation. The pure-Ruby core stays available on JRuby, TruffleRuby and any platform without a prebuilt binary. OMNIZIP_NO_RUST=1 forces pure Ruby.' },
  { title: 'Pure-Ruby fallback everywhere', description: 'The reference implementation that seeded the Rust engine lives inside the gem. A missing native build never blocks an install.' },
  { title: 'Archive formats in one layer', description: 'Omnizip::Formats covers CAB, CHM, HLP, LIT, KWAJ, SZDD and OAB in both directions, plus InstallShield cabinet sets, beside ZIP, 7z, RAR, TAR, ISO, XAR, RPM, OLE and PAR2.' },
  { title: 'Recursive extraction', description: 'Omnizip::Extraction::Archive walks archives inside archives, with file-list and glob selection, SFX detection and pure-Ruby fallbacks.' },
  { title: 'Deterministic writers', description: 'Same input and level produce the same bytes across runs and machines, matching the Rust engine and the other bindings.' },
  { title: 'Ractor-safe architecture', description: 'Registries, caches and configuration live on a per-Ractor Omnizip::Context; codecs and archives run in Ractors on both tiers, and Ruby 4.1 platform gems are included. Call Omnizip.preload_for_ractor! first on Ruby 3.3.' },
  { title: 'Encryption, parity and repair', description: 'AES-256, 7zAES, ZIP and RAR encryption, PBKDF2, CRC and SHA checksums, PAR2 create/verify/repair, archive verification, format conversion and compression profiles.' },
]

const algorithms = [
  { name: 'LZMA', desc: 'High compression ratio' },
  { name: 'LZMA2', desc: 'Improved LZMA' },
  { name: 'BZip2', desc: 'Burrows-Wheeler' },
  { name: 'PPMd7/8', desc: 'Text compression' },
  { name: 'Deflate', desc: 'ZIP-compatible' },
  { name: 'Deflate64', desc: '64 KB window' },
  { name: 'Zstandard', desc: 'Modern fast' },
  { name: 'Store', desc: 'No compression' },
  { name: 'Brotli', desc: 'Rust engine' },
  { name: 'LZ4', desc: 'Rust engine' },
  { name: 'Snappy', desc: 'Rust engine' },
  { name: 'ZPAQ / GLZA / FLAC / FSST', desc: 'Rust engine' },
]

const filters = [
  'BCJ-x86', 'BCJ-ARM', 'BCJ-ARM64', 'BCJ-PPC', 'BCJ-SPARC', 'BCJ-IA64', 'BCJ2', 'Delta',
]
</script>

<style scoped>
@reference "../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-brand-primary;
}

.sig-wall {
  @apply flex flex-wrap gap-2 justify-start lg:justify-end;
}

.feature-item {
  @apply flex gap-3 p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.feature-icon {
  @apply shrink-0 w-6 h-6 rounded-full;
  @apply bg-brand-primary/20 text-brand-primary;
  @apply flex items-center justify-center;
}

.stat-card {
  @apply text-center p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.stat-value {
  @apply text-2xl font-bold text-brand-primary;
}

.stat-label {
  @apply text-sm text-light-muted dark:text-dark-muted;
}
</style>
