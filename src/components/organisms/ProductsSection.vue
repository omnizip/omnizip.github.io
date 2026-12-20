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
          name, sharing one Rust engine — from common archives to Microsoft-specific
          formats to recursive extraction, precompiled for every platform.
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <!-- Omnizip -->
        <ProductCard
          title="Omnizip"
          subtitle="Ruby — The Complete Solution"
          description="One gem with everything: 15+ archive formats, 7z, ZIP, RAR4/5, TAR, ISO, XAR, RPM, OLE, XZ, GZIP, BZIP2, CPIO, PAR2 — plus the former Cabriolet and Excavate libraries bundled under ::Cabriolet and ::Excavate."
          emoji="📦"
          accent-color="#c5505c"
          :formats="['7z', 'ZIP', 'RAR4', 'RAR5', 'TAR', 'ISO', 'XAR', 'RPM', 'OLE', 'XZ', 'GZIP', 'BZIP2']"
          :docs-link="config.docs.omnizip"
          :github-link="config.github.omnizip"
        />

        <!-- omnizip-rs -->
        <ProductCard
          title="omnizip-rs"
          subtitle="Rust — One Workspace"
          description="The single Rust workspace: 32 codec/container crates at reference parity (LZMA, ZSTD, Brotli, bzip2…) plus cabriolet, excavate-rs, the ozip CLI and the omnizip-ffi C ABI. Every binding in every language rides this engine."
          emoji="🦀"
          accent-color="#b274e2"
          :formats="['LZMA', 'ZSTD', 'ZIP', '7z', 'RAR', 'CAB', 'CHM', 'TAR', 'ISO', 'RPM', 'ozip']"
          docs-link="/rust"
          :github-link="config.github.rust"
        />

        <!-- Cabriolet -->
        <ProductCard
          title="Cabriolet"
          subtitle="Microsoft Formats"
          description="Now bundled in the omnizip gem and workspace: Microsoft cabinet and help formats with complete read/write support for CAB, CHM, SZDD, KWAJ, HLP, LIT and OAB, plus InstallShield cabinet sets — every reader on the Rust engine."
          emoji="🚗"
          accent-color="#58bab7"
          :formats="['CAB', 'CHM', 'SZDD', 'KWAJ', 'HLP', 'LIT', 'OAB', 'InstallShield']"
          :docs-link="config.docs.cabriolet"
          :github-link="config.github.cabriolet"
        />

        <!-- Excavate -->
        <ProductCard
          title="Excavate"
          subtitle="Recursive Extraction"
          description="Now bundled in the omnizip gem and workspace: unified extraction for nested archives. Recursive extraction runs on the Rust engine, with pure Ruby as the fallback. Supports MSI, RPM, PKG, and all common formats."
          emoji="⛏️"
          accent-color="#f2a764"
          :formats="['ZIP', '7z', 'TAR', 'GZIP', 'XZ', 'CAB', 'MSI', 'RPM', 'PKG', 'CPIO']"
          :docs-link="config.docs.excavate"
          :github-link="config.github.excavate"
        />

        <!-- Python -->
        <ProductCard
          title="Omnizip for Python"
          subtitle="Wheels — No Compiler Needed"
          description="One abi3 wheel package: omnizip.cabriolet for Microsoft container formats and omnizip.excavate for nested-archive extraction. Precompiled for twelve targets across Linux, macOS and Windows."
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
          description="One npm package with subpath entry points omnizip/cabriolet and omnizip/excavate, compiled from the same Rust engine to WebAssembly. No native build step for browsers or Node."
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
