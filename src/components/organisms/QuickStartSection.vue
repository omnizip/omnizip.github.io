<template>
  <section class="quickstart-section section-padding bg-light-surface dark:bg-dark-surface">
    <div class="container-wide">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          Start in your runtime
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-2xl mx-auto">
          One package per runtime, precompiled for the platforms you deploy to. Pick your
          language and install the same engine.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <a v-for="runtime in runtimes" :key="runtime.id" :href="runtime.href" class="step-card interactive-card block">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-lg font-semibold text-light-text dark:text-dark-text">{{ runtime.name }}</h3>
            <span class="text-2xl" aria-hidden="true">{{ runtime.emoji }}</span>
          </div>
          <div class="step-content">
            <code class="text-sm">{{ runtime.command }}</code>
          </div>
          <p class="mt-3 text-sm text-light-muted dark:text-dark-muted">{{ runtime.description }}</p>
          <span class="mt-4 inline-flex text-sm font-medium text-brand-primary">
            Explore {{ runtime.name }} &rarr;
          </span>
        </a>
      </div>

      <!-- CTA -->
      <div class="mt-12 text-center flex flex-col sm:flex-row items-center justify-center gap-4">
        <BaseButton
          as="a"
          href="/features"
          variant="primary"
          size="lg"
        >
          Read the feature guide
        </BaseButton>
        <BaseButton
          as="a"
          href="/benchmarks"
          variant="secondary"
          size="lg"
        >
          View the benchmarks
        </BaseButton>
      </div>
    </div>
  </section>
</template>

<script setup>
import BaseButton from '../atoms/BaseButton.vue'

const runtimes = [
  {
    id: 'rust',
    name: 'Rust',
    emoji: '🦀',
    command: 'cargo add omnizip',
    href: '/rust',
    description: 'One crate with 40 feature-gated modules, the ozip CLI and the FFI library.',
  },
  {
    id: 'ruby',
    name: 'Ruby',
    emoji: '💎',
    command: 'gem install omnizip',
    href: '/ruby',
    description: 'Precompiled platform gems with a pure-Ruby fallback and Ractor-safe Context.',
  },
  {
    id: 'python',
    name: 'Python',
    emoji: '🐍',
    command: 'pip install omnizip',
    href: '/python',
    description: 'abi3 wheels for fifteen targets — no compiler, no system libraries.',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    emoji: '🟨',
    command: 'npm install omnizip',
    href: '/typescript',
    description: 'WebAssembly with one entry point for browsers and Node.js.',
  },
]
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.step-card {
  @apply relative p-6 rounded-xl;
  @apply bg-light-bg dark:bg-dark-bg;
  @apply border border-light-border dark:border-dark-border;
}

.step-content {
  @apply p-3 rounded-lg mt-3 overflow-x-auto;
  @apply bg-dark-bg text-dark-text;
}

.step-content code,
.step-content pre {
  font-family: 'JetBrains Mono', monospace;
}
</style>
