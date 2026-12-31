<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.2fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">TypeScript runtime · WebAssembly</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            TypeScript
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            The same deterministic Rust engine compiled to WebAssembly. One npm package and one
            entry point cover codecs, archive containers, legacy format classes and recursive
            extraction in browsers and Node.js — with no native build step and no system
            compression libraries.
          </p>
          <div class="flex flex-wrap gap-3 mt-5 text-sm">
            <a href="/formats" class="text-brand-primary hover:underline">Formats &rarr;</a>
            <a href="/extraction" class="text-brand-primary hover:underline">Extraction &rarr;</a>
            <a href="/features" class="text-brand-primary hover:underline">Features &rarr;</a>
            <a href="/benchmarks" class="text-brand-primary hover:underline">Benchmarks &rarr;</a>
          </div>
        </div>
        <div class="glass-card p-6">
          <div class="text-xs font-mono uppercase tracking-widest text-light-muted dark:text-dark-muted mb-3">Install</div>
          <div class="install-box">
            <code>npm install omnizip</code>
          </div>
          <p class="text-sm text-light-muted dark:text-dark-muted mt-4">
            A single precompiled WebAssembly module serves browsers and Node.js; use
            <span class="font-mono text-xs">init()</span> in the browser or
            <span class="font-mono text-xs">initSync({ module })</span> in Node.
          </p>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div class="stat-card">
          <div class="stat-value">22</div>
          <div class="stat-label">Codec names</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">1</div>
          <div class="stat-label">npm entry point</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">2</div>
          <div class="stat-label">Targets: browser + Node</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">0</div>
          <div class="stat-label">Native build step</div>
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
              <h3 class="font-semibold text-light-text dark:text-dark-text">{{ feature.title }}</h3>
              <p class="text-sm text-light-muted dark:text-dark-muted">{{ feature.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- API -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-2 text-light-text dark:text-dark-text">
          One entry point, full engine
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6 max-w-3xl">
          Named exports cover compression, archive handles, format classes and the separate
          extraction wrapper; <code class="font-mono">init</code> (async) and
          <code class="font-mono">initSync</code> load the WebAssembly module.
        </p>
        <div class="glass-card p-6 overflow-x-auto">
          <table class="api-table w-full text-sm">
            <thead>
              <tr>
                <th scope="col" class="text-left">Area</th>
                <th scope="col" class="text-left">API</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in apiRows" :key="row.area">
                <td class="font-semibold">{{ row.area }}</td>
                <td class="font-mono text-xs leading-relaxed">{{ row.api }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Code examples -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">Usage examples</h2>
        <div class="space-y-4">
          <slot name="node-code" />
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <slot name="browser-code" />
            <slot name="extraction-code" />
          </div>
        </div>
      </div>

      <!-- Why not stdlib -->
      <div class="glass-card p-6 mb-16">
        <h2 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
          Why not node:zlib or CompressionStream?
        </h2>
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
          Node 26 <span class="font-mono">node:zlib</span> includes Zstandard, and browsers expose
          gzip/deflate through Compression Streams. Use them for a single compressed stream. For
          archive containers, legacy Microsoft formats, recursive extraction and byte-identical
          output shared with Rust, Ruby and Python, Omnizip ships one WebAssembly module. Note that
          the WASM build excludes Brotli and has a module load cost, so stdlib remains a better
          fit for simple browser gzip/deflate tasks.
        </p>
      </div>

      <!-- Built on -->
      <div class="glass-card p-6 mb-16">
        <h2 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
          The same engine in WebAssembly
        </h2>
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
          The npm package is compiled from the same <span class="font-mono">omnizip</span> crate
          as the native libraries. Codec names, format classes and extraction match the Python
          and Rust bindings, and the output follows the same deterministic contract.
          Legacy <span class="font-mono">@omnizip/cabriolet</span> and
          <span class="font-mono">@omnizip/excavate</span> packages are superseded by the unified
          <span class="font-mono">omnizip</span> package.
        </p>
      </div>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <BaseButton as="a" :href="config.github.ts" target="_blank" rel="noopener" variant="primary" size="lg">
          View on GitHub
        </BaseButton>
        <BaseButton as="a" :href="config.packages.npm" target="_blank" rel="noopener" variant="secondary" size="lg">
          Install from npm
        </BaseButton>
        <BaseButton as="a" href="/features" variant="secondary" size="lg">
          All features
        </BaseButton>
      </div>
    </div>
  </div>
</template>

<script setup>
import BaseButton from '../components/atoms/BaseButton.vue'
import config from '../config'

const features = [
  { title: 'Precompiled WebAssembly', description: 'The npm package ships the compiled engine. No native build step, no node-gyp, no system libraries for browser or Node.' },
  { title: 'One entry point', description: 'Codecs, archive containers, legacy format classes and extraction are exported from the single omnizip package.' },
  { title: 'Browser and Node bootstrap', description: 'Use the async init() default export in browsers, or initSync({ module }) with preloaded bytes in Node where fetch cannot serve package-relative paths.' },
  { title: 'Archive handles and creation', description: 'new Archive(bytes) exposes entries, names, read and extract/extract_safe; create_archive builds zip, tar, 7z, cpio, xar, iso, rpm, ole and compressed tar streams.' },
  { title: 'Top-level format classes', description: 'Cabinet, Chm, Lit, Hlp and InstallShieldHeader plus kwaj_*, szdd_* and oab_* helpers sit beside detect_format and the archive API.' },
  { title: 'Extraction object', description: 'extraction.detect, extraction.extract and extraction.extractRecursive expose the same bounded recursive walker as the other runtimes.' },
  { title: 'Same deterministic engine', description: 'The WebAssembly module is built from the same Rust crate, so codecs and archive writers follow the same deterministic contract.' },
  { title: 'No legacy pieces needed', description: 'Cabriolet and Excavate formats and extraction are part of the unified package; the old @omnizip packages are superseded.' },
]

const apiRows = [
  { area: 'Bootstrap', api: 'init(module_or_path?) default export · initSync({ module })' },
  { area: 'Codecs', api: 'compress(data, codec="zstd", level?) · decompress(data, codec="zstd", expectedSize?) · list_codecs() · list_formats()' },
  { area: 'Archives', api: 'new Archive(bytes) · create_archive(entries, format) · detect_format(data)' },
  { area: 'Archive methods', api: 'entries() · names() · read(index) · read_by_name(name) · extract() · extract_safe()' },
  { area: 'Legacy formats', api: 'Cabinet · Chm · Lit · Hlp · InstallShieldHeader · kwaj_* · szdd_* · oab_*' },
  { area: 'Extraction', api: 'extraction.detect(data) · extraction.extract(data, sourceName) · extraction.extractRecursive(data, sourceName)' },
]
</script>

<style scoped>
@reference "../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-purple;
}

.install-box {
  @apply p-3 rounded-lg overflow-x-auto;
  @apply bg-dark-bg text-dark-text;
}

.install-box code {
  font-family: 'JetBrains Mono', monospace;
}

.feature-item {
  @apply flex gap-3 p-4 rounded-lg;
  @apply bg-light-surface dark:bg-dark-surface;
  @apply border border-light-border dark:border-dark-border;
}

.feature-icon {
  @apply shrink-0 w-6 h-6 rounded-full;
  @apply bg-accent-purple/20 text-accent-purple;
  @apply flex items-center justify-center;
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

.api-table {
  border-collapse: collapse;
}

.api-table th {
  @apply px-4 py-3 text-xs font-mono font-semibold uppercase tracking-widest text-light-muted dark:text-dark-muted;
  border-bottom: 1px solid var(--color-light-border);
}

.api-table td {
  @apply px-4 py-3 align-top;
  border-bottom: 1px solid rgba(128, 128, 128, 0.18);
}

.api-table tbody tr:last-child td {
  border-bottom: 0;
}

:global(.dark) .api-table th {
  border-bottom-color: var(--color-dark-border);
}
</style>
