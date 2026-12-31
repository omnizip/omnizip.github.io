import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://www.omnizip.org',
  output: 'static',
  // URLs are extensionless and never trailing-slashed, exactly as the old
  // SPA linked them. GitHub Pages serves `foo.html` at `/foo`, so
  // build.format: 'file' keeps every legacy URL a 200 with no redirect.
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  // Bare repo-name paths are owned in production by the org's docs sites
  // (GitHub Pages serves them at /<repo>/), so the pages live under /ruby/.
  // These keep pre-existing in-app links working as real 200s.
  //
  // The /blog entries are folded posts: each note now lives as a section of
  // the digest or feature article that replaced it, and the original URL
  // redirects to that section so no inbound link ever 404s. The folded
  // markdown is kept under archive/blog/, outside the collection.
  redirects: {
    '/omnizip': '/ruby',
    '/ruby/omnizip': '/ruby',
    '/ruby/formats': '/formats',
    '/ruby/extraction': '/extraction',
    '/cabriolet': '/formats',
    '/excavate': '/extraction',
    '/blog/2026-12-12-rust-accelerated-gems':
      '/blog/2026-12-20-one-omnizip#the-rust-engine-is-shipped-precompiled-inside-each-package',
    '/blog/2026-12-24-brotli-truncated-stream-fix':
      '/blog/2026-12-24-codecs-reach-parity#the-brotli-decoder-rejects-truncated-streams',
    '/blog/2026-12-24-deflate64-parity-and-streaming':
      '/blog/2026-12-24-codecs-reach-parity#deflate64-creation-matches-7-zip-2600-output-on-the-measured-corpus',
    '/blog/2026-12-24-flac-parity':
      '/blog/2026-12-24-codecs-reach-parity#the-flac-encoder-has-been-measured-against-libflac',
    '/blog/2026-12-24-xz-dictionary-property':
      '/blog/2026-12-24-codecs-reach-parity#xz-streams-declare-and-honour-their-dictionary-sizes',
    '/blog/2026-12-25-december-roundup':
      '/blog/2026-12-24-codecs-reach-parity#the-release-line-also-changes-the-ruby-binding-and-dependency-selection',
    '/blog/2026-12-28-bounded-memory-streaming':
      '/blog/2026-12-24-codecs-reach-parity#the-gzip-encoder-and-zstandard-decoder-operate-within-bounded-memory',
    '/blog/2026-12-30-lz4-lz4hc-libdeflate-parity':
      '/blog/2026-12-31-brotli-large-window-wasm-lzma#the-lz4-lz4hc-and-libdeflate-encoders-have-been-measured-against-reference-tools',
    '/blog/2026-12-31-zstd-libdeflate-parity':
      '/blog/2026-12-31-brotli-large-window-wasm-lzma#zstandard-compression-is-faster-and-matches-reference-ratios',
    '/blog/2026-12-31-brotli-large-window-block-switch-fix':
      '/blog/2026-12-31-brotli-large-window-wasm-lzma#the-release-line-also-fixes-a-brotli-large-window-block-switch-defect',
  },
  integrations: [
    vue(),
    sitemap({
      filter: (page) =>
        !['/ruby/cabriolet', '/ruby/excavate'].includes(new URL(page).pathname),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
})
