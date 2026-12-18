<template>
  <section class="formats-section section-padding">
    <div class="container-wide">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          Supported Formats
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-2xl mx-auto">
          Comprehensive coverage of archive formats and compression algorithms.
          Hover over each format to see read/write capabilities.
        </p>
      </div>

      <!-- Format categories -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <!-- Archive Formats -->
        <div class="format-category">
          <h3 class="text-lg font-semibold mb-4 text-light-text dark:text-dark-text flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-brand-primary/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
              </svg>
            </span>
            Archive Formats (Omnizip)
          </h3>
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="format in archiveFormats" :key="format.name" :format="format.name" :variant="format.variant" :tooltip="format.tooltip" />
          </div>
        </div>

        <!-- Compression Algorithms -->
        <div class="format-category">
          <h3 class="text-lg font-semibold mb-4 text-light-text dark:text-dark-text flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-accent-gold/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-accent-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </span>
            Compression Algorithms
          </h3>
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="algo in compressionAlgos" :key="algo" :format="algo" />
          </div>
        </div>

        <!-- Microsoft Formats -->
        <div class="format-category">
          <h3 class="text-lg font-semibold mb-4 text-light-text dark:text-dark-text flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-accent-teal/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-accent-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </span>
            Microsoft Formats (Cabriolet)
          </h3>
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="format in msFormats" :key="format.name" :format="format.name" :variant="format.variant" :tooltip="format.tooltip" />
          </div>
        </div>

        <!-- Preprocessing Filters -->
        <div class="format-category">
          <h3 class="text-lg font-semibold mb-4 text-light-text dark:text-dark-text flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-accent-purple/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </span>
            Preprocessing Filters
          </h3>
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="f in filters" :key="f" :format="f" />
          </div>
        </div>

        <!-- Advanced Features -->
        <div class="format-category">
          <h3 class="text-lg font-semibold mb-4 text-light-text dark:text-dark-text flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-brand-primary/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </span>
            Advanced Features
          </h3>
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="f in advancedFeatures" :key="f" :format="f" />
          </div>
        </div>

        <!-- Cabriolet Algorithms -->
        <div class="format-category">
          <h3 class="text-lg font-semibold mb-4 text-light-text dark:text-dark-text flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-accent-teal/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-accent-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </span>
            Microsoft Algorithms (Cabriolet)
          </h3>
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="a in msAlgos" :key="a" :format="a" />
          </div>
        </div>
        <!-- Rust Codec Crates -->
        <div class="format-category lg:col-span-3">
          <h3 class="text-lg font-semibold mb-4 text-light-text dark:text-dark-text flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-accent-purple/20 flex items-center justify-center">
              <svg class="w-4 h-4 text-accent-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </span>
            Rust Codec Crates (omnizip-rs)
            <a href="/rust" class="ml-auto text-sm font-medium text-accent-purple hover:underline">Explore the family &rarr;</a>
          </h3>
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="c in rustCodecs" :key="c.name" :format="c.name" :tooltip="c.tooltip" />
          </div>
        </div>
      </div>

      <!-- Legend -->
      <div class="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-light-muted dark:text-dark-muted">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-sm bg-accent-teal/30" />
          <span>Read only</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-sm bg-accent-gold/30" />
          <span>Write only</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-sm bg-brand-primary/30" />
          <span>Read & Write</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import FormatBadge from '../atoms/FormatBadge.vue'

// Omnizip archive formats - all read/write unless noted
const archiveFormats = [
  { name: '7z', variant: 'rw', tooltip: 'Read & Write - Solid, multi-volume, encryption' },
  { name: 'ZIP', variant: 'rw', tooltip: 'Read & Write - ZIP64, AES' },
  { name: 'RAR4', variant: 'rw', tooltip: 'Read & Write - STORE, FASTEST, NORMAL' },
  { name: 'RAR5', variant: 'rw', tooltip: 'Read & Write - LZMA, solid, encryption, multi-volume' },
  { name: 'TAR', variant: 'rw', tooltip: 'Read & Write - POSIX extensions' },
  { name: 'ISO', variant: 'rw', tooltip: 'Read & Write - Rock Ridge, Joliet' },
  { name: 'XAR', variant: 'rw', tooltip: 'Read & Write - macOS packages' },
  { name: 'RPM', variant: 'rw', tooltip: 'Read & Write - Package creation & extraction' },
  { name: 'OLE', variant: 'rw', tooltip: 'Read & Write - MS compound docs (.doc, .xls, .ppt, .msi)' },
  { name: 'MSI', variant: 'read', tooltip: 'Read - Extract from embedded cabinets' },
  { name: 'CPIO', variant: 'rw', tooltip: 'Read & Write - RPM payload support' },
  { name: 'XZ', variant: 'rw', tooltip: 'Read & Write - LZMA2, full XZ Utils compat' },
  { name: 'LZIP', variant: 'rw', tooltip: 'Read & Write' },
  { name: 'GZIP', variant: 'rw', tooltip: 'Read & Write' },
  { name: 'BZIP2', variant: 'rw', tooltip: 'Read & Write' },
  { name: 'PAR2', variant: 'rw', tooltip: 'Read & Write - Reed-Solomon error correction' },
]

// Compression algorithms
const compressionAlgos = [
  'LZMA', 'LZMA2', 'BZip2', 'PPMd7', 'PPMd8', 'Deflate', 'Deflate64', 'Zstandard',
]

// Microsoft formats (Cabriolet) - seven bidirectional, InstallShield read
const msFormats = [
  { name: 'CAB', variant: 'rw', tooltip: 'Read & Write - All compression types' },
  { name: 'CHM', variant: 'rw', tooltip: 'Read & Write - Compiled HTML Help' },
  { name: 'SZDD', variant: 'rw', tooltip: 'Read & Write - Single-file LZSS' },
  { name: 'KWAJ', variant: 'rw', tooltip: 'Read & Write - Installation files' },
  { name: 'HLP', variant: 'rw', tooltip: 'Read & Write - QuickHelp & WinHelp' },
  { name: 'LIT', variant: 'rw', tooltip: 'Read & Write - Non-DRM eBooks' },
  { name: 'OAB', variant: 'rw', tooltip: 'Read & Write - Incremental patches' },
  { name: 'InstallShield', variant: 'read', tooltip: 'Read - InstallShield 5+ cabinet sets' },
]

// Preprocessing filters
const filters = [
  'BCJ-x86', 'BCJ-ARM', 'BCJ-ARM64', 'BCJ-PPC', 'BCJ-SPARC', 'BCJ-IA64', 'BCJ2', 'Delta',
]

// Advanced features
const advancedFeatures = [
  'AES-256', 'BLAKE2sp', 'CRC32', 'CRC64', 'SHA256', 'Multi-volume', 'Solid', 'Parallel (Ractors)',
]

// Microsoft-specific algorithms
const msAlgos = [
  'LZSS', 'MSZIP', 'LZX', 'Quantum',
]

// Rust codec crates (omnizip-rs)
const rustCodecs = [
  { name: 'omnizip-lzma', tooltip: 'LZMA / LZMA2 / XZ / lzip' },
  { name: 'omnizip-zstd', tooltip: 'Zstandard with dictionaries' },
  { name: 'omnizip-brotli', tooltip: 'RFC 7932, quality 0-11' },
  { name: 'omnizip-bzip2', tooltip: 'BWT + MTF + Huffman' },
  { name: 'omnizip-deflate', tooltip: 'RFC 1951 - zlib, gzip, raw' },
  { name: 'omnizip-deflate64', tooltip: '64 KB window DEFLATE64' },
  { name: 'omnizip-libdeflate', tooltip: 'High-speed DEFLATE' },
  { name: 'omnizip-lz4', tooltip: 'LZ4 fast + HC' },
  { name: 'omnizip-snappy', tooltip: 'From-spec Snappy' },
  { name: 'omnizip-ppmd', tooltip: 'PPMd7 + PPMd8' },
  { name: 'omnizip-zpaq', tooltip: 'Context-mixing archival' },
  { name: 'omnizip-glza', tooltip: 'Grammar-based LZ' },
  { name: 'omnizip-fsst', tooltip: 'Fast Static Symbol Table' },
  { name: 'omnizip-flac', tooltip: 'Lossless audio, full LPC' },
  { name: 'omnizip-ricepp', tooltip: 'Integer-pixel data' },
  { name: 'omnizip-blosc', tooltip: 'BLOSC2 shuffle container' },
  { name: 'omnizip-codecs', tooltip: 'Shared Codec trait + registry' },
  { name: 'omnizip-filters', tooltip: 'BCJ + delta filters' },
  { name: 'omnizip-checksum', tooltip: 'CRC-32 / CRC-64 registry' },
  { name: 'omnizip-crypto', tooltip: 'AES, SHA-2, HMAC, PBKDF2, BLAKE2sp' },
  { name: 'omnizip-archive-core', tooltip: 'Archive traits + format sniffing' },
  { name: 'omnizip-zip', tooltip: 'ZIP + ZIP64' },
  { name: 'omnizip-tar', tooltip: 'TAR with POSIX/pax' },
  { name: 'omnizip-sevenzip', tooltip: '7z solid + AES' },
  { name: 'omnizip-rar', tooltip: 'RAR5 rw / RAR4 read' },
  { name: 'omnizip-iso', tooltip: 'ISO 9660 RR + Joliet' },
  { name: 'omnizip-xar', tooltip: 'XAR with XML TOC' },
  { name: 'omnizip-cpio', tooltip: 'cpio newc / CRC' },
  { name: 'omnizip-rpm', tooltip: 'RPM read/write' },
  { name: 'omnizip-par2', tooltip: 'PAR2 Reed-Solomon parity' },
  { name: 'omnizip-ole', tooltip: 'OLE compound documents' },
  { name: 'omnizip-ffi', tooltip: 'C ABI cdylib for the Ruby gem' },
  { name: 'ozip', tooltip: 'The CLI: every codec, every format' },
]
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.format-category {
  @apply p-6 rounded-xl;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}
</style>
