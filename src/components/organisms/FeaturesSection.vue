<template>
  <section class="features-section section-padding bg-light-surface dark:bg-dark-surface">
    <div class="container-wide">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          Why Omnizip?
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-3xl mx-auto">
          The compression engine is built around one promise: the same input produces the same
          bytes on every runtime, every machine and every run. Everything else — one implementation,
          broad format coverage, bounded memory and precompiled packages — supports that promise.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <FeatureCard
          title="One engine, four runtimes"
          description="Rust, Ruby, Python and TypeScript call the same Rust implementation. A codec or format fix lands everywhere at once, with matching APIs and the same output."
          color="teal"
        >
          <template #icon>
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </FeatureCard>

        <FeatureCard
          title="Deterministic by contract"
          description="Same input and level produce byte-identical output across runs, machines and Rust versions — the foundation for content-addressed storage, deduplication and reproducible builds."
          color="gold"
        >
          <template #icon>
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </template>
        </FeatureCard>

        <FeatureCard
          title="Every format in one layer"
          description="Codecs, archive containers and Microsoft/legacy formats are normal modules in one engine. Read and write ZIP, TAR, 7z, RAR, ISO, XAR, RPM, OLE, PAR2, CAB, CHM, HLP, LIT and more."
          color="purple"
        >
          <template #icon>
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          </template>
        </FeatureCard>

        <FeatureCard
          title="No external tools or C libraries"
          description="A pure-Rust core with #![forbid(unsafe_code)] and precompiled bindings. No 7z, tar, unzip, unrar or libarchive process to install, and no system C library to compile against."
          color="primary"
        >
          <template #icon>
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </template>
        </FeatureCard>

        <FeatureCard
          title="Streaming and bounded memory"
          description="Streaming readers and writers, bounded decoder windows and resumable decoding keep memory under control for large inputs; extraction bounds recursion on untrusted archives."
          color="teal"
        >
          <template #icon>
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </template>
        </FeatureCard>

        <FeatureCard
          title="Precompiled everywhere"
          description="Platform gems for Ruby 3.2–4.1 with a pure-Ruby fallback, abi3 wheels for Python, WebAssembly for TypeScript and JavaScript, and one Rust crate with feature-gated modules."
          color="purple"
        >
          <template #icon>
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </template>
        </FeatureCard>
      </div>

      <div class="text-center mt-10">
        <a href="/features" class="text-brand-primary font-medium hover:underline">
          Read the complete feature guide &rarr;
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import FeatureCard from '../molecules/FeatureCard.vue'
</script>
