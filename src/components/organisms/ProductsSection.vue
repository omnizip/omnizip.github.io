<template>
  <section class="products-section section-padding">
    <div class="container-wide">
      <div class="text-center mb-12">
        <h2 class="text-3xl sm:text-4xl font-bold mb-4 text-light-text dark:text-dark-text">
          The Omnizip Suite
        </h2>
        <p class="text-light-muted dark:text-dark-muted max-w-2xl mx-auto">
          One family, one repository per language. Ruby, Rust, Python and
          TypeScript/JavaScript now ship under the single <strong class="text-light-text dark:text-dark-text">omnizip</strong>
          name, sharing one Rust engine — from common archives to cabinet, help and installer
          formats to recursive extraction, precompiled for every platform.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <!-- Omnizip -->
        <ProductCard
          title="Omnizip"
          subtitle="Ruby — one gem, one namespace"
          description="One gem with everything: 15+ archive formats, 7z, ZIP, RAR4/5, TAR, ISO, XAR, RPM, OLE, XZ, GZIP, BZIP2, CPIO, PAR2 — archive formats including CAB, CHM, HLP, LIT, KWAJ, SZDD, OAB and InstallShield via Omnizip::Formats, and nested extraction via Omnizip::Extraction, all backed by the in-gem Rust engine. Ractor-safe registries and configuration through a per-Ractor Context; platform gems for Ruby 3.2–4.1."
          emoji="📦"
          accent-color="#c5505c"
          :formats="['7z', 'ZIP', 'RAR4', 'RAR5', 'TAR', 'ISO', 'XAR', 'RPM', 'OLE', 'XZ', 'GZIP', 'BZIP2']"
          :docs-link="config.docs.omnizip"
          :github-link="config.github.omnizip"
        />

        <!-- omnizip-rs -->
        <ProductCard
          title="omnizip-rs"
          subtitle="Rust — one crate, 40 modules"
          description="One crate on crates.io: every codec, archive format (including omnizip::cab, omnizip::chm, omnizip::hlp, omnizip::lit, omnizip::kwaj, omnizip::szdd, omnizip::oab and omnizip::installshield) and nested extraction (omnizip::nested) behind Cargo features — default all, or trim with default-features = false. Plus the ozip CLI and omnizip-ffi cdylib."
          emoji="🦀"
          accent-color="#b274e2"
          :formats="['LZMA', 'ZSTD', 'ZIP', '7z', 'RAR', 'CAB', 'CHM', 'TAR', 'ISO', 'RPM', 'ozip']"
          docs-link="/rust"
          :github-link="config.github.rust"
        />

        <!-- Python -->
        <ProductCard
          title="Omnizip for Python"
          subtitle="Wheels — No Compiler Needed"
          description="One abi3 wheel package: top-level Cabinet, Chm, Hlp, Lit and InstallShield classes plus lower-case format helpers, with omnizip.nested for the separate nested-archive extraction feature. Precompiled for fifteen targets: manylinux2014, musllinux_1_2, macOS universal2 (x86_64 + arm64) and Windows (win32, amd64, arm64)."
          emoji="🐍"
          accent-color="#3776ab"
          :formats="['CAB', 'CHM', 'HLP', 'LIT', 'ZIP', '7z', 'TAR', 'RPM', 'CPIO']"
          :docs-link="config.docs.python"
          :github-link="config.github.python"
        />

        <!-- TypeScript / JavaScript -->
        <ProductCard
          title="Omnizip for TypeScript"
          subtitle="WebAssembly — Browser & Node"
          description="One npm package with a single entry point — codecs, archive formats and nested extraction, compiled from the same Rust engine to WebAssembly. No native build step for browsers or Node."
          emoji="🟨"
          accent-color="#f7df1e"
          :formats="['CAB', 'CHM', 'HLP', 'LIT', 'ZIP', '7z', 'TAR', 'WASM']"
          :docs-link="config.docs.ts"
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
