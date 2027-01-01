<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.2fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">Python runtime · omnizip wheel</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Python
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            The Python binding to the same deterministic Rust engine behind Rust, Ruby and
            TypeScript. One abi3 wheel package carries the codecs, archive containers, legacy
            format classes and the separate recursive extraction feature — with no compiler and
            no system compression libraries at install.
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
            <code>pip install omnizip</code>
          </div>
          <p class="text-sm text-light-muted dark:text-dark-muted mt-4">
            Precompiled abi3 wheels (<span class="font-mono text-xs">cp310-abi3</span>) for Python
            3.10 and later on Linux, macOS and Windows.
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
          <div class="stat-value">15</div>
          <div class="stat-label">Prebuilt wheel targets</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">1</div>
          <div class="stat-label">Wheel package</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">0</div>
          <div class="stat-label">Compiler required at install</div>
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
          One package, full engine
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6 max-w-3xl">
          Top-level functions cover codecs, archives and file helpers; format classes sit at the
          top level; recursive extraction lives in <code class="font-mono">omnizip.extraction</code>.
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
          <slot name="code" />
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <slot name="formats-code" />
            <slot name="extraction-code" />
          </div>
        </div>
      </div>

      <!-- Platforms -->
      <div class="glass-card p-6 mb-16">
        <h2 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
          Wheel coverage
        </h2>
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
          Linux: manylinux2014 and musllinux_1_2 for x86_64 and aarch64, plus best-effort armv7,
          ppc64le, s390x and riscv64. macOS: universal2 for arm64 and x86_64. Windows: amd64 and
          arm64. The wheel is <span class="font-mono">cp310-abi3</span>, so one build serves
          standard GIL-enabled CPython 3.10 and later. Free-threaded
          <span class="font-mono">cp314-cp314t</span> wheels are published for Linux,
          macOS and Windows; see the <a href="/compatibility" class="text-brand-primary hover:underline">compatibility page</a>
          for the platform list and the GIL-disabled smoke checks.
        </p>
      </div>

      <!-- Why not stdlib -->
      <div class="glass-card p-6 mb-16">
        <h2 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
          Why not the Python standard library?
        </h2>
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
          Python 3.14 adds <span class="font-mono">compression.zstd</span> beside gzip, bz2 and
          lzma, and zipfile/tarfile cover two containers. Those are good defaults when one format
          is all you need. Omnizip adds one deterministic engine across all codecs and containers,
          legacy Microsoft formats, recursive extraction, encryption/parity and matching APIs in
          Rust, Ruby and TypeScript — installed as a precompiled wheel with no compiler.
        </p>
      </div>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <BaseButton as="a" :href="config.github.python" target="_blank" rel="noopener" variant="primary" size="lg">
          View on GitHub
        </BaseButton>
        <BaseButton as="a" :href="config.packages.pypi" target="_blank" rel="noopener" variant="secondary" size="lg">
          Install from PyPI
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
  { title: 'Precompiled abi3 wheels', description: 'One cp310-abi3 wheel per platform covers Python 3.10 and later. No Rust toolchain, C compiler or system zlib/liblzma is needed at install.' },
  { title: 'One package, one namespace', description: 'Codecs, archive containers, file helpers, format classes and extraction all ship in the omnizip package.' },
  { title: 'Top-level format classes', description: 'Cabinet, Chm, Hlp, Lit and InstallShield classes plus kwaj_*, szdd_* and oab_* helpers expose legacy formats beside the general archive API.' },
  { title: 'Separate extraction submodule', description: 'omnizip.extraction provides detect, extract and extract_recursive over zip, tar, gzip, xz, cpio, rpm, xar, OLE, CAB and 7z.' },
  { title: 'Same deterministic engine', description: 'The wheel wraps the same Rust implementation as the other runtimes, so encryption, compression profiles and deterministic output match.' },
  { title: 'Archive containers', description: 'Archive, list_archive, extract_archive, read_from_archive, create_archive and create_bytes cover zip, tar, 7z, rar4/rar5 read, cpio, xar, iso, rpm, ole, par2 and compressed tar streams.' },
  { title: 'File helpers', description: 'compress_file, decompress_file, compress_directory and detect work directly on paths and bytes.' },
  { title: 'Introspection', description: 'list_codecs and list_formats report the engine surface available in the installed wheel.' },
]

const apiRows = [
  { area: 'Codecs', api: 'compress(data, codec="zstd", level=None) · decompress(data, codec="zstd", expected_size=None) · list_codecs()' },
  { area: 'Archives', api: 'Archive.open(path) · Archive.from_bytes(data) · create_bytes(entries, format) · create_archive(path, entries) · extract_archive · list_archive · read_from_archive' },
  { area: 'Files', api: 'compress_file(input, output, codec=None, level=None) · decompress_file(input, output) · compress_directory(dir, output)' },
  { area: 'Detection', api: 'detect(data) · list_formats()' },
  { area: 'Legacy formats', api: 'Cabinet · Chm · Hlp · Lit · InstallShield · kwaj_* · szdd_* · oab_*' },
  { area: 'Extraction', api: 'omnizip.extraction.detect(data) · extract(data, source_name) · extract_recursive(data, source_name)' },
]
</script>

<style scoped>
@reference "../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-teal;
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
