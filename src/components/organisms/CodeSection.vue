<template>
  <section class="code-section section-padding bg-light-surface dark:bg-dark-surface">
    <div class="container-narrow">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          Simple to Use
        </h2>
        <p class="text-light-muted dark:text-dark-muted">
          Clean, intuitive APIs make working with archives a breeze.
        </p>
      </div>

      <!-- Tabs -->
      <div class="flex justify-center gap-2 mb-6">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-btn"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Code panels -->
      <transition name="fade" mode="out-in">
        <CodeBlock
          :key="activeTab"
          :language="currentTab.language"
        >
          {{ currentTab.code }}
        </CodeBlock>
      </transition>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import CodeBlock from '../molecules/CodeBlock.vue'

const activeTab = ref('omnizip')

const tabs = [
  { id: 'omnizip', label: 'Omnizip', language: 'ruby' },
  { id: 'rust', label: 'omnizip-rs', language: 'rust' },
  { id: 'cabriolet', label: 'Cabriolet', language: 'ruby' },
  { id: 'excavate', label: 'Excavate', language: 'ruby' },
]

const codeExamples = {
  omnizip: `# Install the gem
gem install omnizip

# Read a 7z archive
require 'omnizip'

archive = Omnizip::Archive.open('example.7z')
archive.entries.each do |entry|
  puts entry.name
  content = entry.read
end

# Create a new archive
Omnizip::Archive.create('output.zip') do |zip|
  zip.add_file('document.pdf', '/path/to/document.pdf')
  zip.add_directory('images/', '/path/to/images/')
end

# Extract specific files
archive.extract('document.pdf', '/output/path/')`,

  rust: `# Add the codecs you need
cargo add omnizip-lzma omnizip-zstd omnizip-codecs

use omnizip_codecs::{CodecId, CodecRegistry, CompressionLevel};
use omnizip_lzma::LzmaCodec;
use omnizip_zstd::{ZstdCodec, ZstdLevel};

// One-liner per format
let zst = omnizip_zstd::compress(data, ZstdLevel::Default)?;
let xz = omnizip_lzma::xz_compress(data, 6)?;

// Or register codecs and dispatch by id
let mut registry = CodecRegistry::new();
registry.register(Box::new(ZstdCodec::new()));
registry.register(Box::new(LzmaCodec::new()));

let compressed = registry.compress(
    CodecId::ZSTD, data, CompressionLevel::new(9))?;
let original = registry.decompress(
    CodecId::ZSTD, &compressed, data.len() as u32)?;

// Byte-deterministic: the same input and level
// always produce the identical output.
assert_eq!(
    registry.compress(CodecId::ZSTD, data, CompressionLevel::new(9))?,
    compressed,
);`,

  cabriolet: `# Install the gem
gem install cabriolet

# Read a CAB file
require 'cabriolet'

cab = Cabriolet::Cabinet.open('example.cab')
cab.files.each do |file|
  puts file.name
  content = file.read
end

# Read CHM help file
chm = Cabriolet::Chm.open('documentation.chm')
chm.entries.each do |entry|
  puts entry.path
end

# Extract from OAB (Offline Address Book)
oab = Cabriolet::Oab.open('offline.oab')
oab.extract_all('/output/directory/')`,

  excavate: `# Install the gem
gem install excavate

# Extract an archive
require 'excavate'

Excavate::Archive.new('package.zip').extract

# Extract recursively (nested archives)
Excavate::Archive.new('installer.msi').extract(
  recursive_packages: true
)

# Extract specific files
Excavate::Archive.new('data.tar.gz').extract(
  files: ['config/settings.json']
)

# Filter by pattern
Excavate::Archive.new('fonts.zip').extract(
  filter: '**/*.ttf'
)`,
}

const currentTab = computed(() => {
  const tab = tabs.find(t => t.id === activeTab.value)
  return {
    ...tab,
    code: codeExamples[tab.id],
  }
})
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.tab-btn {
  @apply px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200;
  @apply text-light-muted dark:text-dark-muted;
  @apply hover:text-light-text dark:hover:text-dark-text;
  @apply hover:bg-light-bg dark:hover:bg-dark-bg;
}

.tab-btn.active {
  @apply bg-brand-primary/10 text-brand-primary;
}
</style>
