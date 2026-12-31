<template>
  <section class="code-section section-padding bg-light-surface dark:bg-dark-surface">
    <div class="container-narrow">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          One API, four languages
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-2xl mx-auto">
          Compress, inspect and extract with the same verbs and the same engine in every runtime.
          The output is byte-identical whichever language calls it.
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

const activeTab = ref('rust')

const tabs = [
  { id: 'rust', label: 'Rust', language: 'rust' },
  { id: 'ruby', label: 'Ruby', language: 'ruby' },
  { id: 'python', label: 'Python', language: 'python' },
  { id: 'typescript', label: 'TypeScript', language: 'javascript' },
]

const codeExamples = {
  ruby: `# Install the gem
gem install omnizip

require 'omnizip'

# Codecs and archives
blob = Omnizip::Algorithms::Zstd.compress('hello' * 100, level: 3)
plain = Omnizip::Algorithms::Zstd.decompress(blob)

# Archive formats (Omnizip::Formats)
cab = Omnizip::Formats::CAB::Decompressor.new.open('example.cab')
cab.files.each { |file| puts file.filename }

# Extraction (Omnizip::Extraction)
files = Omnizip::Extraction::Archive.new('installer.msi')
  .extract(recursive_packages: true)`,

  rust: `# Cargo.toml — one crate, choose your modules
# omnizip = { version = "0.21", default-features = false, features = ["zstd", "zip"] }

use omnizip::codecs::{Codec, CompressionLevel};
use omnizip::zstd::ZstdCodec;

let codec = ZstdCodec::default();
let compressed = codec.compress(data, CompressionLevel::new(3))?;
let original = codec.decompress(&compressed, data.len() as u32)?;

// Byte-deterministic: the same input and level
// produce identical output on every run and machine.
assert_eq!(compressed, codec.compress(data, CompressionLevel::new(3))?);`,

  python: `# Install the wheel
pip install omnizip

import omnizip
from omnizip import extraction

# Codecs and archives
blob = omnizip.compress(b'hello' * 100, 'zstd', level=3)
assert omnizip.decompress(blob, 'zstd') == b'hello' * 100

# Archive format classes
assert omnizip.detect(cab_bytes) == 'cab'
cab = omnizip.Cabinet.parse(cab_bytes)

# Extraction
files = extraction.extract_recursive(zip_bytes, 'installer.zip')`,

  typescript: `// npm install omnizip
import { initSync, compress, decompress, Cabinet, extraction } from "omnizip";
import { readFileSync } from "node:fs";

initSync({
  module: readFileSync("node_modules/omnizip/omnizip_wasm_bg.wasm"),
});

const packed = compress(new TextEncoder().encode("hello"), "zstd", 3);
const plain = decompress(packed, "zstd");

const cab = new Cabinet(cabBytes);
const files = extraction.extractRecursive(zipBytes, "installer.zip");`,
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
