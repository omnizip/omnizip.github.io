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

const activeTab = ref('ruby')

const tabs = [
  { id: 'ruby', label: 'Ruby', language: 'ruby' },
  { id: 'rust', label: 'Rust', language: 'rust' },
  { id: 'python', label: 'Python', language: 'python' },
  { id: 'typescript', label: 'TypeScript', language: 'javascript' },
]

const codeExamples = {
  ruby: `# Install the gem
gem install omnizip

require 'omnizip'

# Codecs and archives
archive = Omnizip::Archive.open('example.7z')
archive.entries.each do |entry|
  puts entry.name
end

# Archive formats (Omnizip::Formats)
cab = Omnizip::Formats::CAB::Decompressor.new.open('example.cab')
cab.files.each { |file| puts file.filename }

# Extraction (Omnizip::Extraction)
Omnizip::Extraction::Archive.new('installer.msi')
  .extract(recursive_packages: true)`,

  rust: `# Cargo.toml — one crate, choose your modules
# omnizip = { version = "0.21", default-features = false, features = ["zstd", "zip"] }

use omnizip::codecs::{Codec, CompressionLevel};
use omnizip::zstd::ZstdCodec;

let codec = ZstdCodec::default();
let compressed = codec.compress(data, CompressionLevel::new(9))?;
let original = codec.decompress(&compressed, data.len() as u32)?;

// Byte-deterministic: the same input and level
// always produce the identical output.
assert_eq!(compressed, codec.compress(data, CompressionLevel::new(9))?);`,

  python: `# Install the wheel
pip install omnizip

import omnizip
from omnizip import extraction

# Codecs and archives
blob = omnizip.compress(b'hello', 'zstd')
assert omnizip.decompress(blob, 'zstd') == b'hello'

# Archive formats
assert omnizip.detect(open('example.cab', 'rb').read()) == 'cab'
cab = omnizip.Cabinet.parse(open('example.cab', 'rb').read())

# Extraction
files = extraction.extract(open('hello.zip', 'rb').read(), 'hello.zip')`,

  typescript: `// npm install omnizip
import { readFileSync } from "node:fs";
import {
  initSync,
  compress,
  decompress,
  detect_format,
  Cabinet,
  extraction,
} from "omnizip";

initSync({
  module: readFileSync("node_modules/omnizip/omnizip_wasm_bg.wasm"),
});

const packed = compress(data, "zstd", 9);
const format = detect_format(cabBytes); // "cab"
const cab = new Cabinet(cabBytes);
const files = extraction.extract(zipBytes, "hello.zip");`,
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
