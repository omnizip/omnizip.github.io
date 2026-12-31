<template>
  <section class="products-section section-padding">
    <div class="container-wide">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          One engine, four runtimes
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-3xl mx-auto">
          Rust, Ruby, Python and TypeScript ship under the single
          <strong class="text-light-text dark:text-dark-text">omnizip</strong> name and wrap the
          same Rust engine. Install without a compiler, use the same vocabulary in every
          language, and get byte-identical output whichever runtime encodes the data.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <ProductCard
          title="Rust"
          subtitle="The engine — one crate, 40 modules"
          description="The pure-Rust core and the ozip CLI. Every codec, archive container, legacy format and recursive extraction behind Cargo features; trim the build with default-features = false. The same crate also builds the FFI library and WebAssembly bindings."
          emoji="🦀"
          accent-color="#b274e2"
          :formats="['LZMA', 'ZSTD', 'ZIP', '7z', 'RAR', 'CAB', 'CHM', 'TAR', 'ISO', 'RPM', 'ozip']"
          command="cargo add omnizip"
          docs-label="Explore Rust"
          docs-link="/rust"
          :github-link="config.github.rust"
        />

        <ProductCard
          title="Ruby"
          subtitle="Platform gems — Ruby 3.2–4.1"
          description="One gem with the engine precompiled for MRI and a pure-Ruby fallback for JRuby, TruffleRuby and platforms without a native build. Omnizip::Formats and Omnizip::Extraction sit beside codecs and archives; per-Ractor Context keeps Ractors safe."
          emoji="💎"
          accent-color="#c5505c"
          :formats="['CAB', 'CHM', 'HLP', 'LIT', 'ZIP', '7z', 'RAR5', 'TAR', 'ISO', 'RPM', 'PAR2']"
          command="gem install omnizip"
          docs-label="Explore Ruby"
          docs-link="/ruby"
          :github-link="config.github.omnizip"
        />

        <ProductCard
          title="Python"
          subtitle="abi3 wheels — no compiler"
          description="One wheel package for Python 3.10 and later: top-level codec, archive and format APIs, plus omnizip.extraction for the separate recursive extraction feature. Precompiled for fifteen targets across Linux, macOS and Windows."
          emoji="🐍"
          accent-color="#3776ab"
          :formats="['Cabinet', 'Chm', 'Hlp', 'Lit', 'InstallShield', 'ZIP', '7z', 'TAR', 'RPM', 'CPIO']"
          command="pip install omnizip"
          docs-label="Explore Python"
          docs-link="/python"
          :github-link="config.github.python"
        />

        <ProductCard
          title="TypeScript"
          subtitle="WebAssembly — browser and Node"
          description="One npm package with a single entry point, compiled from the same Rust engine to WebAssembly. Codecs, archive classes, legacy formats and extraction work in browsers and Node with no native build step."
          emoji="🟨"
          accent-color="#f7df1e"
          :formats="['CAB', 'CHM', 'HLP', 'LIT', 'ZIP', '7z', 'TAR', 'Archive', 'extraction']"
          command="npm install omnizip"
          docs-label="Explore TypeScript"
          docs-link="/typescript"
          :github-link="config.github.ts"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import ProductCard from '../molecules/ProductCard.vue'
import config from '../../config'
</script>
