<template>
  <div class="product-card glass-card overflow-hidden">
    <div class="p-6 sm:p-8 flex flex-col h-full">
      <div class="flex items-start gap-4 mb-5">
        <div
          class="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
          :style="{ backgroundColor: `${accentColor}20` }"
        >
          <span class="text-2xl" aria-hidden="true">{{ emoji }}</span>
        </div>
        <div class="flex-grow">
          <h3 class="text-xl font-bold text-light-text dark:text-dark-text mb-1">
            {{ title }}
          </h3>
          <p class="text-sm text-light-muted dark:text-dark-muted">
            {{ subtitle }}
          </p>
        </div>
      </div>

      <p class="text-light-text dark:text-dark-text mb-5 leading-relaxed text-sm sm:text-base">
        {{ description }}
      </p>

      <div v-if="command" class="mb-5">
        <code class="install-command block text-sm">{{ command }}</code>
      </div>

      <div class="mb-6">
        <h4 class="text-xs font-semibold uppercase tracking-wider text-light-muted dark:text-dark-muted mb-3">
          Highlights
        </h4>
        <div class="flex flex-wrap gap-2">
          <FormatBadge
            v-for="format in formats"
            :key="format"
            :format="format"
            size="sm"
          />
        </div>
      </div>

      <div class="mt-auto">
        <slot name="actions">
          <div class="flex gap-3">
            <BaseButton
              as="a"
              :href="docsLink"
              variant="primary"
              size="sm"
            >
              {{ docsLabel }}
            </BaseButton>
            <BaseButton
              as="a"
              :href="githubLink"
              target="_blank"
              rel="noopener"
              variant="secondary"
              size="sm"
            >
              GitHub
            </BaseButton>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import FormatBadge from '../atoms/FormatBadge.vue'
import BaseButton from '../atoms/BaseButton.vue'

defineProps({
  title: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    required: true,
  },
  emoji: {
    type: String,
    default: '📦',
  },
  accentColor: {
    type: String,
    default: '#c5505c',
  },
  formats: {
    type: Array,
    default: () => [],
  },
  command: {
    type: String,
    default: '',
  },
  docsLabel: {
    type: String,
    default: 'Documentation',
  },
  docsLink: {
    type: String,
    default: '',
  },
  githubLink: {
    type: String,
    default: '',
  },
})
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.product-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.install-command {
  @apply px-3 py-2 rounded-lg overflow-x-auto;
  @apply bg-dark-bg text-dark-text;
  font-family: 'JetBrains Mono', monospace;
}
</style>
