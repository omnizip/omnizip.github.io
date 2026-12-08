<template>
  <div class="compress-strip glass-card mx-auto max-w-3xl p-6 text-left" aria-hidden="true">
    <div class="flex items-baseline justify-between mb-3">
      <span class="text-xs font-mono uppercase tracking-wider text-light-muted dark:text-dark-muted">
        enwik8 &middot; 100,000,000 bytes in
      </span>
      <span class="text-xs font-mono text-accent-teal">round trip: ok</span>
    </div>
    <div class="hex-row" :class="{ compressed: stripCompressed }">
      <span v-for="(b, i) in hexBytes" :key="i" class="hex-byte" :style="{ transitionDelay: `${(hexBytes.length - i) * 18}ms` }">{{ b }}</span>
    </div>
    <div class="mt-4 flex items-baseline justify-between gap-4">
      <span class="text-xs font-mono text-light-muted dark:text-dark-muted truncate">
        {{ stripCompressed ? 'lzma/9 · 100,000,000 B → ' + heroOutputBytes + ' B' : 'lzma/9 · compressing…' }}
      </span>
      <span class="ratio-label font-mono" :class="{ shown: stripCompressed }">ratio {{ heroRatio }}</span>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'

const stripCompressed = ref(false)

// Measured on enwik8 with omnizip-bench (release build); see the announcement post.
const heroOutputBytes = ref('24,867,032')
const heroRatio = ref('24.9%')

const hexBytes = Array.from({ length: 28 }, (_, i) =>
  (i * 7 + 0x2f).toString(16).padStart(2, '0')
)

onMounted(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    stripCompressed.value = true
  } else {
    setTimeout(() => { stripCompressed.value = true }, 700)
  }
})
</script>

<style scoped>
@reference "../../assets/styles/main.css";

/* Signature: the compression strip */
.hex-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hex-byte {
  @apply font-mono text-xs px-1.5 py-0.5 rounded-sm;
  @apply bg-accent-teal/10 text-accent-teal;
  transition: opacity 480ms ease, transform 480ms ease;
}

.hex-row.compressed .hex-byte:nth-child(2n) {
  opacity: 0;
  transform: scale(0.4);
}

.hex-row.compressed .hex-byte {
  @apply bg-accent-purple/10 text-accent-purple;
}

.ratio-label {
  @apply text-sm font-bold text-accent-purple;
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 400ms ease 600ms, transform 400ms ease 600ms;
}

.ratio-label.shown {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .hex-byte,
  .ratio-label {
    transition: none;
  }
}
</style>
