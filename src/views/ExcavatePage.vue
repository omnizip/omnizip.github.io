<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.15fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">Ruby + Rust engine · Recursive extraction</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Excavate
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            Unified extraction for nested archives. Born in the Fontist project,
            now part of the Omnizip suite — with native recursive extraction in
            the Rust engine inside the gem, and pure Ruby as the universal fallback.
          </p>
          <p class="mt-3 text-sm text-light-muted dark:text-dark-muted">
            Now bundled in the <a href="/ruby/omnizip" class="text-accent-teal hover:underline">omnizip</a>
            gem and Rust workspace: install with <code class="font-mono">gem install omnizip</code>
            and use <code class="font-mono">Excavate</code> / <code class="font-mono">Omnizip::Excavate</code>.
          </p>
        </div>
        <div class="nest-chain" aria-label="The ZIP signature nested three levels deep — recursion is the product">
          <div class="nest-level">
            <MagicPlate label="archive.zip" accent="gold" :tokens="['50','4B','03','04']" />
          </div>
          <div class="nest-arrow" aria-hidden="true">↓</div>
          <div class="nest-level indent-1">
            <MagicPlate label="bundle.zip" accent="gold" :tokens="['50','4B','03','04']" />
          </div>
          <div class="nest-arrow indent-1" aria-hidden="true">↓</div>
          <div class="nest-level indent-2">
            <MagicPlate label="fonts.zip" accent="gold" :tokens="['50','4B','03','04']" />
          </div>
          <span class="nest-caption font-mono">the same signature, all the way down</span>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div class="stat-card">
          <div class="stat-value">10+</div>
          <div class="stat-label">Archive Formats</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">Ruby + Rust</div>
          <div class="stat-label">Engine + pure-Ruby fallback</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">∞</div>
          <div class="stat-label">Nesting Depth</div>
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

      <!-- Supported Formats -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Supported Formats (All Recursive)
        </h2>
        <div class="glass-card p-6">
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="format in formats" :key="format" :format="format" variant="read" :tooltip="tooltips[format] || ''" />
          </div>
          <p class="text-sm text-light-muted dark:text-dark-muted mt-4">
            Self-extracting executables (CAB and 7-Zip SFX) are detected and
            unpacked automatically.
          </p>
        </div>
      </div>

      <!-- Code Example -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Usage Examples
        </h2>
        <!-- The usage example hydrates as a CodeBlock island (client:visible)
             passed in by src/pages/ruby/excavate.astro. -->
        <slot name="code" />
      </div>

      <!-- Built on -->
      <div class="glass-card p-6 mb-16 flex flex-col sm:flex-row items-center justify-center gap-6 text-center sm:text-left">
        <div class="flex items-center gap-6">
          <a href="/ruby/omnizip" class="text-lg font-bold text-brand-primary hover:underline">Omnizip</a>
          <span class="text-light-muted dark:text-dark-muted">+</span>
          <a href="/ruby/cabriolet" class="text-lg font-bold text-accent-teal hover:underline">Cabriolet</a>
          <span class="text-light-muted dark:text-dark-muted">=</span>
          <span class="text-lg font-bold text-accent-gold">Excavate</span>
        </div>
        <p class="text-sm text-light-muted dark:text-dark-muted max-w-sm">
          The extraction engines are Omnizip and Cabriolet — Rust-accelerated, pure Ruby underneath.
        </p>
      </div>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <BaseButton
          as="a"
          :href="config.docs.excavate"
          variant="primary"
          size="lg"
        >
          Full Documentation
        </BaseButton>
        <BaseButton
          as="a"
          :href="config.github.excavate"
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
  { title: 'Recursive Extraction', description: 'Archives within archives, unpacked to the bottom — multi-level nested paths included' },
  { title: 'Unified Interface', description: 'One Archive class across every format; no format-specific handlers in your code' },
  { title: 'Selective Extraction', description: 'Take exactly what you need by file list, glob filter, or predicate' },
  { title: 'SFX Detection', description: 'Self-extracting CAB and 7-Zip executables recognized and unpacked' },
  { title: 'Rust Engine In-Gem', description: 'Native recursive extraction — extract_recursive from excavate-rs 0.1.1 — walks the nested tree in one engine pass; anything the engine cannot parse falls back to the Ruby extractors automatically' },
  { title: 'Runs Everywhere', description: 'Precompiled platform gems or pure Ruby — MRI, JRuby, TruffleRuby, every OS' },
  { title: 'Command Line', description: 'A CLI for when you just want the files out' },
]

const formats = ['ZIP', '7z', 'TAR', 'GZIP', 'XZ', 'CAB', 'MSI', 'RPM', 'PKG', 'CPIO', 'SFX']

const tooltips = {
  ZIP: 'Including nested archives',
  PKG: 'XAR packages (macOS installers)',
  SFX: 'Self-extracting CAB / 7-Zip executables',
}

</script>

<style scoped>
@reference "../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-gold;
}

.nest-chain {
  @apply flex flex-col items-start lg:items-end gap-1.5;
}

.indent-1 {
  @apply ml-6 lg:ml-0 lg:mr-6;
}

.indent-2 {
  @apply ml-12 lg:ml-0 lg:mr-12;
}

.nest-arrow {
  @apply text-accent-gold/60 text-sm leading-none pl-2;
}

.nest-caption {
  @apply text-[10px] uppercase tracking-widest text-light-muted dark:text-dark-muted mt-1;
}

.feature-item {
  @apply flex gap-3 p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.feature-icon {
  @apply shrink-0 w-6 h-6 rounded-full;
  @apply bg-accent-gold/20 text-accent-gold;
  @apply flex items-center justify-center;
}

.stat-card {
  @apply text-center p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.stat-value {
  @apply text-2xl font-bold text-accent-gold;
}

.stat-label {
  @apply text-sm text-light-muted dark:text-dark-muted;
}
</style>
