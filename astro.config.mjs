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
    '/omnizip': '/ruby/omnizip',
    '/cabriolet': '/ruby/formats',
    '/excavate': '/ruby/extraction',
    '/blog/2026-12-12-rust-accelerated-gems':
      '/blog/2026-12-20-one-omnizip#the-rust-engine-comes-inside-the-package',
    '/blog/2026-12-24-brotli-truncated-stream-fix':
      '/blog/2026-12-24-codecs-reach-parity#a-brotli-truncation-guard-from-the-nightly-fuzzer',
    '/blog/2026-12-24-deflate64-parity-and-streaming':
      '/blog/2026-12-24-codecs-reach-parity#deflate64-reaches-7-zip-parity',
    '/blog/2026-12-24-flac-parity':
      '/blog/2026-12-24-codecs-reach-parity#flac-reaches-libflac-parity',
    '/blog/2026-12-24-xz-dictionary-property':
      '/blog/2026-12-24-codecs-reach-parity#xz-dictionary-sizes-honoured',
  },
  integrations: [vue(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
})
