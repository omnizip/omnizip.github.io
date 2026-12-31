<template>
  <section class="use-cases-section section-padding bg-light-surface dark:bg-dark-surface">
    <div class="container-wide">
      <div class="text-center mb-12">
        <span class="eyebrow">Who it is for</span>
        <h2 class="text-3xl sm:text-4xl font-bold mt-3 mb-4 text-light-text dark:text-dark-text">
          Built for teams that cannot afford surprise bytes
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-3xl mx-auto">
          Omnizip is designed for workloads where compression is part of an identity, an
          untrusted input boundary, or a product delivered in more than one language.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <a
          v-for="item in audiences"
          :key="item.title"
          :href="item.href"
          class="audience-card interactive-card p-6 block"
        >
          <div class="audience-tag font-mono">{{ item.tag }}</div>
          <h3 class="text-lg font-bold mb-2 text-light-text dark:text-dark-text">{{ item.title }}</h3>
          <p class="text-sm text-light-muted dark:text-dark-muted leading-relaxed">{{ item.description }}</p>
          <span class="audience-link">Read the use case &rarr;</span>
        </a>
      </div>

      <div class="text-center mt-10 flex flex-col sm:flex-row justify-center gap-4">
        <a href="/use-cases" class="link-primary">All use cases &rarr;</a>
        <a href="/compare" class="link-secondary">Compare capabilities &rarr;</a>
        <a href="/docs" class="link-secondary">Documentation map &rarr;</a>
      </div>
    </div>
  </section>
</template>

<script setup>
const audiences = [
  {
    tag: 'Applications and libraries',
    title: 'Ship one engine across your stack',
    description: 'Replace shelling out to 7z, tar, unzip, unrar or libarchive and keep one compression vocabulary across services, plugins and clients.',
    href: '/use-cases#case-4',
  },
  {
    tag: 'Content-addressed storage',
    title: 'Keep object identities stable',
    description: 'Byte-identical output across runs, machines and runtimes keeps content-addressed IDs and deduplication stable when a job moves.',
    href: '/use-cases#case-1',
  },
  {
    tag: 'Package and font pipelines',
    title: 'Unpack archives inside installers',
    description: 'Recursive extraction with bounded descent handles composite installers, font bundles and nested archives without custom recursion code.',
    href: '/use-cases#case-2',
  },
  {
    tag: 'Preservation and migration',
    title: 'Bring legacy formats into one library',
    description: 'CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB and InstallShield are first-class modules beside ZIP, 7z and TAR — read, write and extract.',
    href: '/use-cases#case-3',
  },
]
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.eyebrow {
  @apply inline-block text-xs font-mono font-semibold uppercase tracking-widest;
  @apply text-accent-teal;
}

.audience-card {
  height: 100%;
}

.audience-tag {
  @apply inline-block text-[11px] uppercase tracking-widest px-2 py-0.5 rounded-full mb-4;
  @apply bg-accent-teal/10 text-accent-teal;
}

.audience-link {
  @apply mt-4 inline-flex text-sm font-medium text-brand-primary;
}

.link-primary {
  @apply text-sm font-medium text-brand-primary hover:underline;
}

.link-secondary {
  @apply text-sm font-medium text-light-muted dark:text-dark-muted hover:text-brand-primary hover:underline;
}
</style>
