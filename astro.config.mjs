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
  redirects: {
    '/omnizip': '/ruby/omnizip',
    '/cabriolet': '/ruby/cabriolet',
    '/excavate': '/ruby/excavate',
  },
  integrations: [vue(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
})
