<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.15fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">Pure Ruby · The flagship</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Omnizip
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            Comprehensive compression library for Ruby — pure Ruby at the core, with the
            Rust engine (omnizip-rs) accelerating codecs, whole-archive reads, Microsoft
            formats (Omnizip::Formats), nested extraction (Omnizip::Extraction) and
            format-reader extraction through the same API. Supports more formats than
            libarchive, libmspack, 7-zip, and xz combined.
          </p>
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
          <div class="stat-value">10+</div>
          <div class="stat-label">Archive Formats</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">8 + 16</div>
          <div class="stat-label">Algorithms (Ruby core + Rust engine)</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">6000+</div>
          <div class="stat-label">Tests (100% pass)</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">0</div>
          <div class="stat-label">Native Dependencies</div>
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
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          Archive Formats (Read & Write)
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
            <FormatBadge format="CAB" variant="rw" tooltip="Microsoft Cabinet — Omnizip::Formats" />
            <FormatBadge format="CHM" variant="rw" tooltip="Compiled HTML Help — Omnizip::Formats" />
            <FormatBadge format="SZDD" variant="rw" tooltip="Single-file LZSS — Omnizip::Formats" />
            <FormatBadge format="KWAJ" variant="rw" tooltip="Microsoft setup packages — Omnizip::Formats" />
            <FormatBadge format="HLP" variant="rw" tooltip="QuickHelp &amp; WinHelp — Omnizip::Formats" />
            <FormatBadge format="LIT" variant="rw" tooltip="Microsoft Reader eBook — Omnizip::Formats" />
            <FormatBadge format="OAB" variant="rw" tooltip="Offline Address Book — Omnizip::Formats" />
            <FormatBadge format="InstallShield" variant="read" tooltip="InstallShield 5+ cabinet sets — Omnizip::Formats" />
          </div>
        </div>
      </div>

      <!-- Compression Algorithms -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Compression Algorithms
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
          Preprocessing Filters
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
          Usage Examples
        </h2>
        <!-- The usage example hydrates as a CodeBlock island (client:visible)
             passed in by src/pages/ruby/omnizip.astro. -->
        <slot name="code" />
      </div>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <BaseButton
          as="a"
          :href="config.docs.omnizip"
          variant="primary"
          size="lg"
        >
          Full Documentation
        </BaseButton>
        <BaseButton
          as="a"
          :href="config.github.omnizip"
          target="_blank"
          rel="noopener"
          variant="secondary"
          size="lg"
        >
          View on GitHub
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
  { title: 'Pure Ruby', description: 'No native dependencies. Works on MRI, JRuby, TruffleRuby' },
  { title: 'Prebuilt Rust Engine', description: 'Platform gems ship the omnizip-rs cdylib — codecs, whole-archive reads, format-reader extraction and MSI install paths run on Rust with zero compilation; prebuilt for Ruby 3.2–4.1. OMNIZIP_NO_RUST=1 forces pure Ruby' },
  { title: 'Rust Archive Tier', description: 'Format-reader extraction — ZIP, 7z, TAR, cpio, ISO, XAR, RAR — routes through the cdylib archive tier (ozip_arch_read_entry), with the pure-Ruby readers as the fallback' },
  { title: 'Microsoft Formats', description: 'Omnizip::Formats — CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB and InstallShield, complete read/write, with every reader on the in-gem Rust engine' },
  { title: 'Nested Extraction', description: 'Omnizip::Extraction::Archive walks nested archives (ZIP, 7z, TAR, GZIP, XZ, CAB, RPM, CPIO) recursively — a native engine pass with the pure-Ruby extractors as the fallback' },
  { title: '7-Zip Format', description: 'Full read/write with solid compression, multi-volume' },
  { title: 'XZ Format', description: 'Complete LZMA2 support with XZ Utils compatibility' },
  { title: 'RAR Support', description: 'RAR4 read all/write some, RAR5 full read/write' },
  { title: 'ZIP & ZIP64', description: 'Full support including WinZip AES encryption' },
  { title: 'RPM & OLE', description: 'Read/write RPM packages and OLE compound documents (.doc, .xls, .msi)' },
  { title: 'XAR & MSI', description: 'macOS XAR packages; extract files from MSI embedded cabinets' },
  { title: 'PAR2 Archives', description: 'Reed-Solomon error correction and recovery' },
  { title: 'AES-256 Encryption', description: 'Password protection with PBKDF2 key derivation' },
  { title: 'Parallel Processing', description: 'Multi-threaded parallel compression and extraction using Ractors' },
  { title: 'Ractor-Safe', description: 'Registries, caches and configuration live on a per-Ractor Omnizip::Context while global read-only tables stay shared. Codecs and archives run in Ractors on both tiers — the Rust engine binds per Ractor through the ffi gem, and pure-Ruby PPMd7 bytes match the engine — while the parallel pools switch to inline work inside a Ractor. Call Omnizip.preload_for_ractor! first on Ruby 3.3.' },
  { title: 'Compression Profiles', description: 'Content-class detection picks the codec automatically' },
  { title: 'Format Converter', description: 'Convert archives between formats, single or batch' },
  { title: 'Verify & Repair', description: 'Archive verification, structural repair, PAR2 create/verify/repair' },
]

const algorithms = [
  { name: 'LZMA', desc: 'High compression ratio' },
  { name: 'LZMA2', desc: 'Improved LZMA' },
  { name: 'BZip2', desc: 'Burrows-Wheeler' },
  { name: 'PPMd7/8', desc: 'Text compression' },
  { name: 'Deflate', desc: 'ZIP-compatible' },
  { name: 'Deflate64', desc: '64KB window' },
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
