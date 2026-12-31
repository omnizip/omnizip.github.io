<template>
  <section class="formats-section section-padding">
    <div class="container-wide">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          Every format in the normal layer
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-3xl mx-auto">
          Codecs, archive containers and legacy Microsoft formats share one module tree and one
          API in every runtime. There is no vendor-silo feature and no separate package to
          install for the archive formats.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div v-for="category in categories" :key="category.title" class="format-category">
          <div class="flex items-start gap-3 mb-4">
            <span class="category-icon" :style="{ backgroundColor: category.bg, color: category.color }">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="category.icon" />
              </svg>
            </span>
            <div>
              <h3 class="text-lg font-semibold text-light-text dark:text-dark-text">{{ category.title }}</h3>
              <p class="text-sm text-light-muted dark:text-dark-muted">{{ category.subtitle }}</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <FormatBadge
              v-for="item in category.items"
              :key="item.name"
              :format="item.name"
              :variant="item.variant || 'default'"
              :tooltip="item.tooltip || ''"
            />
          </div>
        </div>
      </div>

      <div class="mt-10 text-center flex flex-col sm:flex-row items-center justify-center gap-4">
        <a href="/formats" class="text-brand-primary font-medium hover:underline">
          See the full format catalog and read/write matrix &rarr;
        </a>
        <a href="/extraction" class="text-accent-teal font-medium hover:underline">
          Recursive extraction is a separate feature &rarr;
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import FormatBadge from '../atoms/FormatBadge.vue'

const categories = [
  {
    title: 'Codecs',
    subtitle: 'Compression algorithms and containers behind one Codec trait',
    icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
    bg: 'rgba(242, 167, 100, 0.2)',
    color: '#f2a764',
    items: [
      { name: 'LZMA', tooltip: 'LZMA / LZMA2 / XZ / lzip / lzma-alone' },
      { name: 'ZSTD', tooltip: 'Zstandard with dictionaries and bounded-window streaming' },
      { name: 'Brotli', tooltip: 'RFC 7932 quality 0–11 and large-window encoding' },
      { name: 'DEFLATE', tooltip: 'zlib, gzip and raw DEFLATE' },
      { name: 'Deflate64', tooltip: 'ZIP method 9 with a 64 KB window' },
      { name: 'libdeflate', tooltip: 'In-house libdeflate-compatible DEFLATE' },
      { name: 'BZip2', tooltip: 'BWT + MTF + Huffman' },
      { name: 'LZ4', tooltip: 'LZ4 block/frame and LZ4HC' },
      { name: 'Snappy', tooltip: 'From-spec Snappy' },
      { name: 'PPMd7', tooltip: 'Prediction by partial matching' },
      { name: 'PPMd8', tooltip: 'Prediction by partial matching' },
      { name: 'ZPAQ', tooltip: 'Context-mixing archival codec' },
      { name: 'GLZA', tooltip: 'Grammar-based compression' },
      { name: 'FSST', tooltip: 'Fast Static Symbol Table' },
      { name: 'Rice++', tooltip: 'Integer-pixel data' },
      { name: 'FLAC', tooltip: 'Lossless audio with windowed LPC' },
      { name: 'BLOSC2', tooltip: 'Multi-codec scientific-array container' },
    ],
  },
  {
    title: 'Archive containers',
    subtitle: 'Read and write with deterministic creation where supported',
    icon: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4',
    bg: 'rgba(197, 80, 92, 0.2)',
    color: '#c5505c',
    items: [
      { name: 'ZIP', variant: 'rw', tooltip: 'ZIP + ZIP64 read/write' },
      { name: 'TAR', variant: 'rw', tooltip: 'POSIX/pax read/write; .tar.gz/bz2/xz/zst' },
      { name: '7z', variant: 'rw', tooltip: 'Solid archives and 7zAES' },
      { name: 'RAR4', variant: 'rw', tooltip: 'Read all; write STORE, FASTEST and NORMAL' },
      { name: 'RAR5', variant: 'rw', tooltip: 'Read/write; solid, AES-256, multi-volume' },
      { name: 'CPIO', variant: 'rw', tooltip: 'newc and CRC read/write' },
      { name: 'ISO', variant: 'rw', tooltip: 'ISO 9660 Rock Ridge and Joliet read/write' },
      { name: 'XAR', variant: 'rw', tooltip: 'XAR packages with XML TOC' },
      { name: 'RPM', variant: 'rw', tooltip: 'RPM packages read/write' },
      { name: 'OLE', variant: 'rw', tooltip: 'OLE compound documents' },
      { name: 'MSI', variant: 'read', tooltip: 'Extract files from embedded cabinets' },
      { name: 'PAR2', variant: 'rw', tooltip: 'Reed-Solomon parity create/verify/repair' },
    ],
  },
  {
    title: 'Microsoft and legacy formats',
    subtitle: 'First-class modules in the same layer — not a separate feature',
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    bg: 'rgba(88, 186, 183, 0.2)',
    color: '#58bab7',
    items: [
      { name: 'CAB', variant: 'rw', tooltip: 'None, LZSS, MSZIP, LZX and Quantum; multi-part and embedded search' },
      { name: 'CHM', variant: 'rw', tooltip: 'Compiled HTML Help read/write' },
      { name: 'HLP', variant: 'rw', tooltip: 'QuickHelp and WinHelp 3.x/4.x read/write' },
      { name: 'LIT', variant: 'rw', tooltip: 'Non-DRM eBook read/write' },
      { name: 'KWAJ', variant: 'rw', tooltip: 'Installation compressed files read/write' },
      { name: 'SZDD', variant: 'rw', tooltip: 'Single-file LZSS read/write' },
      { name: 'OAB', variant: 'rw', tooltip: 'Offline Address Books and incremental patches' },
      { name: 'InstallShield', variant: 'read', tooltip: 'InstallShield 5+ cabinet sets read and extracted' },
    ],
  },
  {
    title: 'Recursive extraction',
    subtitle: 'Separate from formats: walk archives inside archives',
    icon: 'M4 7v10c0 2 1.5 3 3.5 3h9c2 0 3.5-1 3.5-3V7M4 7c0-2 1.5-3 3.5-3h9C18.5 4 20 5 20 7M4 7c0 2 1.5 3 3.5 3h9c2 0 3.5-1 3.5-3',
    bg: 'rgba(178, 116, 226, 0.2)',
    color: '#b274e2',
    items: [
      { name: 'ZIP', variant: 'read', tooltip: 'Recursive walk' },
      { name: '7z', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'TAR', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'GZIP', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'XZ', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'CPIO', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'RPM', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'XAR', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'OLE', variant: 'read', tooltip: 'Recursive walk' },
      { name: 'CAB', variant: 'read', tooltip: 'Recursive walk' },
    ],
  },
]
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.format-category {
  @apply p-6 rounded-xl;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.category-icon {
  @apply w-10 h-10 rounded-lg flex items-center justify-center shrink-0;
}
</style>
