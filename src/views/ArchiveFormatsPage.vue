<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.15fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">Ruby + Rust engine · Omnizip::Formats</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Archive formats
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            Archive and help formats in Ruby, with every format reader running on a Rust
            engine shipped inside the gem — precompiled per platform, pure Ruby wherever the
            engine cannot run. Omnizip::Formats supports CAB, CHM, HLP, LIT, KWAJ, SZDD and OAB
            in both directions, alongside InstallShield cabinet sets, ZIP, 7z, RAR, TAR and the
            other archive containers.
          </p>
          <p class="mt-3 text-sm text-light-muted dark:text-dark-muted">
            Part of the <a href="/ruby/omnizip" class="text-accent-teal hover:underline">omnizip</a>
            gem and Rust engine: install with <code class="font-mono">gem install omnizip</code>
            and use <code class="font-mono">Omnizip::Formats</code> for CAB, CHM, HLP, LIT, KWAJ,
            SZDD, OAB and InstallShield beside the other archive formats.
          </p>
        </div>
        <div class="sig-wall" aria-label="ASCII magic numbers of archive formats">
          <MagicPlate label="CAB" accent="teal" :tokens="['MSCF']" />
          <MagicPlate label="CHM" accent="teal" :tokens="['ITSF']" />
          <MagicPlate label="SZDD" accent="teal" :tokens="['SZDD']" />
          <MagicPlate label="KWAJ" accent="teal" :tokens="['KWAJ']" />
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div class="stat-card" style="--accent: #58bab7;">
          <div class="stat-value">8</div>
          <div class="stat-label">Archive Formats</div>
        </div>
        <div class="stat-card" style="--accent: #58bab7;">
          <div class="stat-value">5</div>
          <div class="stat-label">Compression Algorithms</div>
        </div>
        <div class="stat-card" style="--accent: #58bab7;">
          <div class="stat-value">0</div>
          <div class="stat-label">Install-time compiler required</div>
        </div>
        <div class="stat-card" style="--accent: #58bab7;">
          <div class="stat-value">8/8</div>
          <div class="stat-label">Format readers on the Rust engine</div>
        </div>
      </div>

      <!-- Features -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Key Features
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="feature in features" :key="feature.title" class="feature-item">
            <div class="feature-icon" style="background: rgba(88, 186, 183, 0.2); color: #58bab7;">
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

      <!-- Formats -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-3 text-light-text dark:text-dark-text">
          Supported Formats
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6">
          Seven formats are complete read/write; InstallShield cabinet sets are read and extracted.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div v-for="format in formats" :key="format.name" class="format-item">
            <FormatBadge :format="format.name" :variant="format.variant" />
            <div class="ml-3">
              <div class="font-medium text-light-text dark:text-dark-text">{{ format.fullName }}</div>
              <div class="text-sm text-light-muted dark:text-dark-muted">{{ format.description }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Rust crate -->
      <div class="glass-card p-6 mb-16">
        <h2 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
          In the Rust engine
        </h2>
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
          <span class="font-mono">omnizip::cab</span>, <span class="font-mono">omnizip::chm</span>,
          <span class="font-mono">omnizip::hlp</span>, <span class="font-mono">omnizip::lit</span>,
          <span class="font-mono">omnizip::kwaj</span>, <span class="font-mono">omnizip::szdd</span>,
          <span class="font-mono">omnizip::oab</span> and <span class="font-mono">omnizip::installshield</span>
          are top-level modules of the <span class="font-mono">omnizip</span> crate, each with its own
          Cargo feature: the complete read/write port — CAB writer with MSZIP, LZX and Quantum
          encoders byte-identical to the Ruby reference, CHM/HLP/LIT readers and writers,
          InstallShield, SZDD/KWAJ/OAB, validator, modifier, repairer/salvage and a streaming
          API — shared with the Python and TypeScript bindings.
        </p>
      </div>

      <!-- Compression Algorithms -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Compression Algorithms
        </h2>
        <div class="glass-card p-6">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div v-for="algo in algorithms" :key="algo.name" class="text-center p-3 rounded-lg bg-light-bg dark:bg-dark-bg">
              <div class="font-mono font-semibold text-accent-teal">{{ algo.name }}</div>
              <div class="text-xs text-light-muted dark:text-dark-muted">{{ algo.desc }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Code Example -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Usage Examples
        </h2>
        <!-- The usage example hydrates as a CodeBlock island (client:visible)
             passed in by src/pages/ruby/formats.astro. -->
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
  { title: 'Rust Engine In-Gem', description: 'Every format reader — CAB, CHM, HLP, LIT, SZDD, KWAJ, OAB, InstallShield — runs on the magnus extension built from the omnizip crate\'s top-level format modules; 25× faster bulk CAB extraction' },
  { title: 'Always Installs', description: 'No Rust toolchain needed: precompiled platform gems, or an automatic pure-Ruby fallback at install and at runtime' },
  { title: 'Full Bidirectional', description: 'Complete read AND write for all seven bidirectional formats' },
  { title: 'CAB Archives', description: 'All compression types, multi-part, embedded search' },
  { title: 'CAB Write Side in Rust', description: 'MSZIP, LZX and Quantum encoders byte-identical to the Ruby reference — plus validator, modifier, repairer/salvage and streaming APIs in the crate' },
  { title: 'CHM Help Files', description: 'Extract and create compiled HTML help files' },
  { title: 'HLP Support', description: 'Both QuickHelp (DOS) and WinHelp 3.x/4.x formats' },
  { title: 'InstallShield Cabinets', description: 'InstallShield 5+ cabinet sets: header, volumes, split files, MSZIP/LZX chunks, MD5' },
  { title: 'OAB Address Books', description: 'Offline address books with incremental patches' },
  { title: 'libmspack Compatible', description: '73 parity tests, 100% compatible extraction' },
  { title: 'Comprehensive CLI', description: '30+ commands for all operations' },
]

const formats = [
  { name: 'CAB', variant: 'rw', fullName: 'Cabinet archive', description: 'Software distribution, multi-part spanning' },
  { name: 'CHM', variant: 'rw', fullName: 'Compiled HTML Help', description: 'Windows help files with LZX compression' },
  { name: 'SZDD', variant: 'rw', fullName: 'Single-file LZSS', description: 'DOS utilities, .TX_ style compression' },
  { name: 'KWAJ', variant: 'rw', fullName: 'Installation File', description: 'Setup packages' },
  { name: 'HLP', variant: 'rw', fullName: 'Windows Help', description: 'QuickHelp (DOS) & WinHelp 3.x/4.x' },
  { name: 'LIT', variant: 'rw', fullName: 'LIT eBook', description: 'Non-DRM eBook format' },
  { name: 'OAB', variant: 'rw', fullName: 'Offline Address Book', description: 'Outlook/Exchange address data' },
  { name: 'InstallShield', variant: 'read', fullName: 'InstallShield 5+ Cabinet Set', description: 'data1.hdr header + data volumes, read and extracted' },
]

const algorithms = [
  { name: 'None', desc: 'Uncompressed storage' },
  { name: 'LZSS', desc: '4KB window, 3 modes' },
  { name: 'MSZIP', desc: 'DEFLATE/RFC 1951' },
  { name: 'LZX', desc: 'Intel E8 preprocessing' },
  { name: 'Quantum', desc: 'Adaptive arithmetic' },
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
  @apply flex items-center justify-center;
}

.stat-card {
  @apply text-center p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.stat-value {
  @apply text-2xl font-bold;
  color: var(--accent, #58bab7);
}

.stat-label {
  @apply text-sm text-light-muted dark:text-dark-muted;
}

.format-item {
  @apply flex items-start p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}
</style>
