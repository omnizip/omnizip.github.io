<template>
  <section class="proof-section section-padding">
    <div class="container-wide">
      <div class="text-center mb-12">
        <span class="eyebrow">Proof, not promises</span>
        <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
          Measured ratios. Tested determinism. Stated limits.
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-3xl mx-auto">
          We publish what we have measured and say what we have not. Codec ratios are checked
          against reference tools; determinism and interop are enforced in CI; the benchmark
          page lists its current scope and its open gaps.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a href="/benchmarks" class="proof-card interactive-card p-6 block">
          <div class="proof-tag font-mono">Ratios</div>
          <h3 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
            Codec ratios at reference parity
          </h3>
          <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
            All 29 measured codec configurations plus FLAC are compared with xz, zstd, brotli,
            gzip, bzip2, lz4, 7zz, libdeflate-gzip and flac on Calgary. Byte counts and ratios
            are exact; timing values are directional on one host.
          </p>
          <span class="proof-link">Read the benchmark tables &rarr;</span>
        </a>

        <a href="/features#determinism" class="proof-card interactive-card p-6 block">
          <div class="proof-tag font-mono">Determinism</div>
          <h3 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
            Same input, same bytes
          </h3>
          <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
            Every encoder is tested for byte-identical double-encode and reference decoders
            validate the streams. That contract is what makes content-addressed identities
            stable across machines and runtimes.
          </p>
          <span class="proof-link">See our guarantees &rarr;</span>
        </a>

        <a href="/benchmarks#scope" class="proof-card interactive-card p-6 block">
          <div class="proof-tag font-mono">Scope</div>
          <h3 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">
            Stated limits
          </h3>
          <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">
            The published benchmark page covers codec ratios and directional throughput today.
            Archive-level comparisons against libarchive and peak-memory benchmarks are not yet
            published, and we do not claim them.
          </p>
          <span class="proof-link">Read the scope section &rarr;</span>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-purple;
}

.proof-card {
  height: 100%;
}

.proof-tag {
  @apply inline-block text-[11px] uppercase tracking-widest px-2 py-0.5 rounded-full mb-4;
  @apply bg-accent-purple/10 text-accent-purple;
}

.proof-link {
  @apply mt-4 inline-flex text-sm font-medium text-brand-primary;
}
</style>
