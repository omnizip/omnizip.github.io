<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.2fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">Capability · Cross-runtime formats</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Formats
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            Codecs, archive containers and Microsoft/legacy formats are top-level modules in the
            <span class="font-mono">omnizip</span> engine. The same layer is available in Rust,
            Ruby, Python and TypeScript: no vendor-silo feature, no separate format package, and
            no external archive tool.
          </p>
          <p class="mt-3 text-sm text-light-muted dark:text-dark-muted">
            Browse the API in each runtime:
            <a href="/rust" class="text-brand-primary hover:underline">Rust</a> ·
            <a href="/ruby" class="text-brand-primary hover:underline">Ruby</a> ·
            <a href="/python" class="text-brand-primary hover:underline">Python</a> ·
            <a href="/typescript" class="text-brand-primary hover:underline">TypeScript</a>.
            Recursive extraction is a <a href="/extraction" class="text-accent-teal hover:underline">separate feature</a>.
          </p>
        </div>
        <div class="sig-wall" aria-label="File signature magic numbers of supported formats">
          <MagicPlate label="CAB" accent="teal" :tokens="['MSCF']" />
          <MagicPlate label="CHM" accent="teal" :tokens="['ITSF']" />
          <MagicPlate label="7z" :tokens="['37','7A','BC','AF']" />
          <MagicPlate label="ZIP" :tokens="['50','4B','03','04']" />
          <MagicPlate label="RAR" :tokens="['52','61','72','21']" />
          <MagicPlate label="XZ" :tokens="['FD','37','7A','58','5A']" />
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div class="stat-card">
          <div class="stat-value">40</div>
          <div class="stat-label">Cargo modules / features</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">8</div>
          <div class="stat-label">Legacy Microsoft formats</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">4</div>
          <div class="stat-label">Runtimes, one implementation</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">0</div>
          <div class="stat-label">External archive tools needed</div>
        </div>
      </div>

      <!-- Features -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          How the format layer works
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

      <!-- Archive containers -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-2 text-light-text dark:text-dark-text">
          Archive containers
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6 max-w-3xl">
          Read/write unless noted. Writers that support deterministic creation normalize metadata
          and ordering; partial write support is marked explicitly.
        </p>
        <div class="glass-card overflow-x-auto">
          <table class="format-table w-full text-sm">
            <thead>
              <tr>
                <th scope="col" class="text-left">Format</th>
                <th scope="col" class="text-left">Access</th>
                <th scope="col" class="text-left">Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="format in containers" :key="format.name">
                <td class="font-mono font-semibold">
                  <FormatBadge :format="format.name" :variant="format.variant" />
                </td>
                <td class="text-sm">
                  {{ format.access }}
                </td>
                <td class="text-light-muted dark:text-dark-muted">{{ format.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Legacy formats -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-2 text-light-text dark:text-dark-text">
          Microsoft and legacy formats
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6 max-w-3xl">
          Seven formats are complete read/write; InstallShield cabinet sets are read and
          extracted. Every reader runs on the Rust engine in the precompiled bindings, with a
          pure-Ruby fallback in the gem.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="format in legacyFormats" :key="format.name" class="format-item">
            <FormatBadge :format="format.name" :variant="format.variant" />
            <div class="ml-3">
              <div class="font-medium text-light-text dark:text-dark-text">{{ format.fullName }}</div>
              <div class="text-sm text-light-muted dark:text-dark-muted">{{ format.description }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Legacy compression methods -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Legacy compression methods
        </h2>
        <div class="glass-card p-6">
          <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div v-for="algo in algorithms" :key="algo.name" class="text-center p-3 rounded-lg bg-light-bg dark:bg-dark-bg">
              <div class="font-mono font-semibold text-accent-teal">{{ algo.name }}</div>
              <div class="text-xs text-light-muted dark:text-dark-muted">{{ algo.desc }}</div>
            </div>
          </div>
          <p class="text-sm text-light-muted dark:text-dark-muted mt-4">
            CAB write support covers MSZIP, LZX and Quantum with encoders byte-identical to the
            Ruby reference. The crate also provides validator, modifier, repairer/salvage and
            streaming APIs.
          </p>
        </div>
      </div>

      <!-- Codecs -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-2 text-light-text dark:text-dark-text">
          Codecs
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6 max-w-3xl">
          Each codec is a feature-gated module behind the shared <code class="font-mono">Codec</code>
          trait and registry. Ratios and speed are published on the
          <a href="/benchmarks" class="text-brand-primary hover:underline">benchmarks page</a>.
        </p>
        <div class="glass-card p-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div v-for="codec in codecs" :key="codec.name" class="codec-item">
              <div class="font-mono font-semibold text-accent-teal text-sm">{{ codec.name }}</div>
              <div class="text-xs text-light-muted dark:text-dark-muted">{{ codec.desc }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- In the crate -->
      <div class="glass-card p-6 mb-16">
        <h2 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
          In the Rust engine and every binding
        </h2>
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
          <span class="font-mono">omnizip::cab</span>, <span class="font-mono">omnizip::chm</span>,
          <span class="font-mono">omnizip::hlp</span>, <span class="font-mono">omnizip::lit</span>,
          <span class="font-mono">omnizip::kwaj</span>, <span class="font-mono">omnizip::szdd</span>,
          <span class="font-mono">omnizip::oab</span> and <span class="font-mono">omnizip::installshield</span>
          are top-level modules of the <span class="font-mono">omnizip</span> crate, each with its own
          Cargo feature beside <span class="font-mono">zip</span>, <span class="font-mono">tar</span>,
          <span class="font-mono">sevenzip</span>, <span class="font-mono">rar</span>,
          <span class="font-mono">iso</span>, <span class="font-mono">xar</span>,
          <span class="font-mono">cpio</span>, <span class="font-mono">rpm</span>,
          <span class="font-mono">ole</span>, <span class="font-mono">par2</span> and
          <span class="font-mono">archive_core</span>. The Python wheel exposes top-level
          <span class="font-mono">Cabinet</span>, <span class="font-mono">Chm</span>,
          <span class="font-mono">Hlp</span>, <span class="font-mono">Lit</span> and
          <span class="font-mono">InstallShield</span> classes plus the lower-case helpers; the
          TypeScript package exports the same classes; Ruby uses
          <span class="font-mono">Omnizip::Formats</span>.
        </p>
      </div>

      <!-- Code examples -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-2 text-light-text dark:text-dark-text">
          The same format access in every runtime
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6">
          Pick any language: the module, read/write access and deterministic output are the same.
        </p>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 class="code-label">Rust</h3>
            <slot name="rust-code" />
          </div>
          <div>
            <h3 class="code-label">Ruby</h3>
            <slot name="ruby-code" />
          </div>
          <div>
            <h3 class="code-label">Python</h3>
            <slot name="python-code" />
          </div>
          <div>
            <h3 class="code-label">TypeScript</h3>
            <slot name="ts-code" />
          </div>
        </div>
      </div>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <BaseButton as="a" href="/rust" variant="primary" size="lg">
          Rust format modules
        </BaseButton>
        <BaseButton as="a" href="/extraction" variant="secondary" size="lg">
          Recursive extraction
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

const features = [
  { title: 'One format layer in every runtime', description: 'Top-level modules in the omnizip crate, Omnizip::Formats in Ruby, top-level classes in Python and exported classes in TypeScript — all backed by the same implementation.' },
  { title: 'Rust engine, not a C binding', description: 'The format readers and writers are pure Rust inside the crate. Precompiled bindings ship the engine; Rust is the authority and the Ruby fallback mirrors it.' },
  { title: 'Bidirectional by default', description: 'Complete read and write for the container formats and for seven legacy formats; partial writers and read-only formats are marked explicitly in the tables.' },
  { title: 'Legacy formats are first-class', description: 'CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB and InstallShield sit beside ZIP, 7z and TAR in the normal layer with no separate feature or package.' },
  { title: 'Deterministic writers', description: 'Writers that offer deterministic creation normalize timestamps and entry ordering, so the same tree produces the same archive bytes.' },
  { title: 'Reference-verified interop', description: 'Fixtures from reference suites and libmspack parity tests cover the format layer; 73 parity tests cover the legacy formats.' },
  { title: 'CAB toolkit in Rust', description: 'CAB write support covers MSZIP, LZX and Quantum with encoders byte-identical to the Ruby reference, plus validator, modifier, repairer/salvage and streaming APIs.' },
  { title: 'One package, no toolchain', description: 'Install gem, wheel, npm package or crate and use the format APIs directly. No Rust toolchain, C compiler or external archive binary is needed at runtime.' },
]

const containers = [
  { name: 'ZIP', variant: 'rw', access: 'Read & write', description: 'ZIP and ZIP64 — verified past 4 GiB and 65,535 entries; WinZip AES; methods 0/8/9/12/14/93/95/98/99 (Store, Deflate, Deflate64, BZip2, LZMA, Zstd, XZ, PPMd, IPA LZFSE); deterministic IDML/EPUB package mode and bounded reader policy' },
  { name: 'TAR', variant: 'rw', access: 'Read & write', description: 'POSIX/pax extensions; deterministic creation; streaming reader with entry data offsets; compressed tar (.gz/.bz2/.xz/.zst); GNU sparse maps validated and rejected explicitly from extraction until reconstruction is implemented' },
  { name: '7z', variant: 'rw', access: 'Read & write', description: 'Solid archives, multi-volume output, 7zAES encryption and a Delta/BCJ filter pipeline (x86, ARM, ARMThumb, ARM64, PPC, IA64, SPARC)' },
  { name: 'ar / .deb', variant: 'rw', access: 'Read & write / .deb layout read', description: 'GNU and BSD ar long names and deterministic ar writer; .deb validation of debian-binary plus control.tar.* and data.tar.* members' },
  { name: 'LHA / LZH', variant: 'rw', access: 'Read & read-stored write', description: 'Header levels 0–3, -lh0-/-lh5-/-lh6-/-lh7- decoding and deterministic stored -lh0- writing' },
  { name: 'WARC', variant: 'rw', access: 'Read & write', description: 'WARC 1.x record parsing and deterministic record writing' },
  { name: 'mtree', variant: 'read', access: 'Manifest read / verify / write', description: 'BSD mtree parser, filesystem verification and canonical writer' },
  { name: 'RAR4', variant: 'rw', access: 'Read all / write basic', description: 'Reads LZSS, PPMd and VM filters; writes STORE, FASTEST and NORMAL' },
  { name: 'RAR5', variant: 'rw', access: 'Read & write', description: 'AES-256, encrypted headers, solid archives, multi-volume and recovery' },
  { name: 'CPIO', variant: 'rw', access: 'Read & write', description: 'newc and CRC formats — also the payload container inside RPM' },
  { name: 'ISO', variant: 'rw', access: 'Read & write', description: 'ISO 9660 Rock Ridge and Joliet dual-tree writer' },
  { name: 'XAR', variant: 'rw', access: 'Read & write', description: 'XML table of contents and per-file checksums; macOS packages' },
  { name: 'RPM', variant: 'rw', access: 'Read & write', description: 'Metadata, payloads over the engine codecs, package creation and extraction' },
  { name: 'OLE', variant: 'rw', access: 'Read & write', description: 'Compound documents: .doc, .xls, .ppt, .msi' },
  { name: 'MSI', variant: 'read', access: 'Read', description: 'Extract files from embedded cabinets' },
  { name: 'PAR2', variant: 'rw', access: 'Read & write', description: 'Reed-Solomon parity creation, verification and repair' },
]

const legacyFormats = [
  { name: 'CAB', variant: 'rw', fullName: 'Cabinet archive', description: 'Software distribution, multi-part spanning, embedded search' },
  { name: 'CHM', variant: 'rw', fullName: 'Compiled HTML Help', description: 'Windows help files with LZX compression' },
  { name: 'SZDD', variant: 'rw', fullName: 'Single-file LZSS', description: 'DOS utilities, .TX_ style compression' },
  { name: 'KWAJ', variant: 'rw', fullName: 'Installation File', description: 'Setup packages' },
  { name: 'HLP', variant: 'rw', fullName: 'Windows Help', description: 'QuickHelp (DOS) and WinHelp 3.x/4.x' },
  { name: 'LIT', variant: 'rw', fullName: 'LIT eBook', description: 'Non-DRM eBook format' },
  { name: 'OAB', variant: 'rw', fullName: 'Offline Address Book', description: 'Outlook/Exchange address data with incremental patches' },
  { name: 'InstallShield', variant: 'read', fullName: 'InstallShield 5+ Cabinet Set', description: 'data1.hdr header plus data volumes, read and extracted' },
]

const algorithms = [
  { name: 'None', desc: 'Uncompressed storage' },
  { name: 'LZSS', desc: '4 KB window, 3 modes' },
  { name: 'MSZIP', desc: 'DEFLATE / RFC 1951' },
  { name: 'LZX', desc: 'Intel E8 preprocessing' },
  { name: 'Quantum', desc: 'Adaptive arithmetic' },
]

const codecs = [
  { name: 'LZMA / LZMA2', desc: 'LZMA, XZ, lzip and lzma-alone containers' },
  { name: 'ZSTD', desc: 'Zstandard frames, dictionaries, bounded-window streaming, seekable frames, patch-from/prefix and RFC 9842 dcz framing' },
  { name: 'bzip3', desc: 'BWT + LZP + RLE + context-mixing, file and frame formats' },
  { name: 'LZFSE', desc: 'Apple LZFSE/LZVN/FSE blocks; ZIP method 99 IPA' },
  { name: 'Brotli', desc: 'RFC 7932 quality 0–11 and large-window encoding' },
  { name: 'DEFLATE', desc: 'zlib, gzip and raw with resumable decoding' },
  { name: 'Deflate64', desc: 'ZIP method 9 with a 64 KB window' },
  { name: 'libdeflate', desc: 'In-house libdeflate-compatible DEFLATE' },
  { name: 'BZip2', desc: 'BWT + MTF + RLE + Huffman' },
  { name: 'LZ4 / LZ4HC', desc: 'Block and frame formats' },
  { name: 'Snappy', desc: 'From-spec Snappy' },
  { name: 'PPMd7 / PPMd8', desc: 'Prediction by partial matching' },
  { name: 'ZPAQ', desc: 'Context mixing with a 7-model portfolio' },
  { name: 'GLZA', desc: 'Grammar-based compression' },
  { name: 'FSST', desc: 'Fast Static Symbol Table for strings' },
  { name: 'Rice++', desc: 'Integer-pixel data for FITS and sensors' },
  { name: 'FLAC', desc: 'Lossless audio with windowed LPC and Rice coding' },
  { name: 'BLOSC2', desc: 'Multi-codec scientific-array container' },
]
</script>

<style scoped>
@reference "../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-teal;
}

.sig-wall {
  @apply flex flex-wrap gap-3 justify-start lg:justify-end;
}

.feature-item {
  @apply flex gap-3 p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.feature-icon {
  @apply shrink-0 w-6 h-6 rounded-full;
  @apply bg-accent-teal/20 text-accent-teal;
  @apply flex items-center justify-center;
}

.stat-card {
  @apply text-center p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.stat-value {
  @apply text-2xl font-bold text-accent-teal;
}

.stat-label {
  @apply text-sm text-light-muted dark:text-dark-muted;
}

.format-item {
  @apply flex items-start p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.codec-item {
  @apply p-3 rounded-lg bg-light-bg dark:bg-dark-bg;
}

.code-label {
  @apply text-sm font-mono uppercase tracking-widest text-light-muted dark:text-dark-muted mb-2;
}

.format-table {
  border-collapse: collapse;
}

.format-table th {
  @apply px-4 py-3 text-xs font-mono font-semibold uppercase tracking-widest text-light-muted dark:text-dark-muted;
  border-bottom: 1px solid var(--color-light-border);
}

.format-table td {
  @apply px-4 py-3 align-top;
  border-bottom: 1px solid rgba(128, 128, 128, 0.18);
}

.format-table tbody tr:last-child td {
  border-bottom: 0;
}

:global(.dark) .format-table th {
  border-bottom-color: var(--color-dark-border);
}
</style>
