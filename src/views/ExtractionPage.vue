<template>
  <div class="product-page section-padding">
    <div class="container-narrow">
      <!-- Header -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.2fr,1fr] items-center gap-10 mb-12">
        <div>
          <span class="eyebrow">Feature · Cross-runtime extraction</span>
          <h1 class="text-4xl sm:text-5xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
            Extraction
          </h1>
          <p class="text-lg text-light-muted dark:text-dark-muted">
            Recursive extraction for archives inside archives. This is a separate feature from
            the format layer, available in Rust, Ruby, Python and TypeScript through the same
            engine and the same walker. Installation packages, font bundles and composite
            archives unpack in one call.
          </p>
          <p class="mt-3 text-sm text-light-muted dark:text-dark-muted">
            APIs: Rust <code class="font-mono">omnizip::extraction</code> · Ruby
            <code class="font-mono">Omnizip::Extraction</code> · Python
            <code class="font-mono">omnizip.extraction</code> · TypeScript
            <code class="font-mono">extraction</code>. Part of
            <a href="/features" class="text-accent-gold hover:underline">one engine in every runtime</a>.
          </p>
        </div>
        <div class="nest-chain" aria-label="An archive signature nested three levels deep">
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
          <div class="stat-label">Archive formats traversed</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">4</div>
          <div class="stat-label">Runtimes, one walker</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">Bounded</div>
          <div class="stat-label">Recursive descent cap</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">0</div>
          <div class="stat-label">External extractor tools</div>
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

      <!-- Supported formats -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-6 text-light-text dark:text-dark-text">
          Supported formats
        </h2>
        <div class="glass-card p-6">
          <div class="flex flex-wrap gap-2">
            <FormatBadge v-for="format in formats" :key="format" :format="format" variant="read" :tooltip="tooltips[format] || ''" />
          </div>
          <p class="text-sm text-light-muted dark:text-dark-muted mt-4">
            Detection is by content rather than file extension. Self-extracting executables
            (CAB and 7-Zip SFX) are recognized and unpacked automatically.
          </p>
        </div>
      </div>

      <!-- Code examples -->
      <div class="mb-16">
        <h2 class="text-2xl font-bold mb-2 text-light-text dark:text-dark-text">
          One operation, four runtimes
        </h2>
        <p class="text-light-muted dark:text-dark-muted mb-6">
          Each binding exposes single-level and recursive extraction plus detection. Ruby adds
          the <code class="font-mono">Archive</code> class and its file/glob selection helpers.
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

      <!-- Built on -->
      <div class="glass-card p-6 mb-16">
        <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed text-center">
          Extraction lives in the <code class="font-mono">extraction</code> module of the
          <span class="font-mono">omnizip</span> crate (Cargo feature
          <code class="font-mono">extraction</code>). The same walker backs the Rust API, the
          Python extension, the TypeScript WebAssembly export and the Ruby native extension;
          the pure-Ruby extractors in the gem are the fallback when no native build is available.
          Format reading itself is documented on the
          <a href="/formats" class="text-accent-gold hover:underline">formats page</a>.
        </p>
      </div>

      <!-- Links -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <BaseButton as="a" href="/formats" variant="primary" size="lg">
          Browse formats
        </BaseButton>
        <BaseButton as="a" href="/features" variant="secondary" size="lg">
          All features
        </BaseButton>
        <BaseButton as="a" href="/benchmarks" variant="secondary" size="lg">
          Benchmarks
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
  { title: 'Recursive Extraction', description: 'Archives within archives are unpacked to the bottom, with multi-level nested paths included.' },
  { title: 'One interface across formats', description: 'Detection, extraction and recursive expansion share one API in every runtime; your code does not branch per format.' },
  { title: 'Selective extraction', description: 'Ruby exposes the Archive class with file lists, glob filters and predicates; Rust exposes selection helpers; Python and TypeScript return named extracted files.' },
  { title: 'SFX Detection', description: 'Self-extracting CAB and 7-Zip executables are recognized and unpacked.' },
  { title: 'One walker in every engine', description: 'The Rust engine\'s extraction module walks the nested tree in one pass and backs the Rust, Python, TypeScript and Ruby entry points.' },
  { title: 'Bounded descent', description: 'Recursive descent is capped so composite chains cannot cause unbounded work; an unparseable sub-archive remains a leaf file rather than being guessed at.' },
  { title: 'Ruby pure fallback', description: 'When the precompiled extension is unavailable, the default pure-Ruby extractors handle the same operations.' },
  { title: 'No external extractors', description: 'No unzip, unrar, 7z, cabextract or tar process is launched to unpack nested archives.' },
]

const formats = ['ZIP', '7z', 'TAR', 'GZIP', 'XZ', 'CPIO', 'RPM', 'XAR', 'OLE', 'CAB', 'MSI', 'SFX']

const tooltips = {
  ZIP: 'Single-level and recursive extraction',
  '7z': 'Single-level and recursive extraction',
  TAR: 'Single-level and recursive extraction',
  GZIP: 'Single-level and recursive extraction',
  XZ: 'Single-level and recursive extraction',
  CPIO: 'Single-level and recursive extraction',
  RPM: 'Single-level and recursive extraction',
  XAR: 'macOS XAR packages',
  OLE: 'OLE compound documents',
  CAB: 'CAB cabinets and SFX executables',
  MSI: 'MSI installers through embedded cabinets',
  SFX: 'Self-extracting CAB and 7-Zip executables',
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

.code-label {
  @apply text-sm font-mono uppercase tracking-widest text-light-muted dark:text-dark-muted mb-2;
}
</style>
