#!/usr/bin/env node
// Zero-dependency quality gate for the built Omnizip website.
// Checks per-page metadata, structured data, heading structure, accessibility
// hooks, social card, RSS feed, sitemap canonical set and reduced-motion CSS.

import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(process.argv[1]), '..')
const DIST = path.join(ROOT, 'dist')
const ORIGIN = 'https://www.omnizip.org'

const CANONICAL_PAGES = [
  '/',
  '/features',
  '/formats',
  '/extraction',
  '/benchmarks',
  '/rust',
  '/ruby',
  '/python',
  '/typescript',
  '/compare',
  '/use-cases',
  '/migrate',
  '/docs',
  '/security',
  '/determinism',
  '/compatibility',
  '/cli',
  '/changelog',
  '/faq',
  '/demo',
  '/blog',
  '/privacy',
  '/terms',
]

const REDIRECT_PAGES = ['/omnizip', '/ruby/omnizip', '/ruby/formats', '/ruby/extraction', '/ruby/cabriolet', '/ruby/excavate', '/cabriolet', '/excavate']

let passed = 0
let failed = 0

function check(label, condition, detail = '') {
  if (condition) {
    passed += 1
    if (process.env.VERBOSE) console.log(`PASS  ${label}${detail ? ` — ${detail}` : ''}`)
  } else {
    failed += 1
    console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`)
  }
}

function fileForRoute(route) {
  if (route === '/') return path.join(DIST, 'index.html')
  return path.join(DIST, `${route.replace(/^\//, '')}.html`)
}

function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function meta(html, attr, name) {
  const re = new RegExp(`<meta[^>]*${attr}="${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*content="([^"]*)"`, 'i')
  const alt = new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'i')
  return html.match(re)?.[1] ?? html.match(alt)?.[1] ?? null
}

function linkHref(html, rel) {
  const re = new RegExp(`<link[^>]*rel="${rel}"[^>]*href="([^"]*)"`, 'i')
  const alt = new RegExp(`<link[^>]*href="([^"]*)"[^>]*rel="${rel}"`, 'i')
  return html.match(re)?.[1] ?? html.match(alt)?.[1] ?? null
}

if (!fs.existsSync(DIST)) {
  console.error('dist/ does not exist — run npm run build first')
  process.exit(2)
}

const htmlFiles = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (entry.name.endsWith('.html')) htmlFiles.push(full)
  }
}
walk(DIST)

const blogPages = htmlFiles.filter(
  (f) => path.dirname(f) === path.join(DIST, 'blog') && !/http-equiv="refresh"/i.test(fs.readFileSync(f, 'utf8'))
)

const allPages = [...CANONICAL_PAGES.map((r) => ({ route: r, file: fileForRoute(r), isBlog: false })), ...blogPages.map((f) => ({ route: `/blog/${path.basename(f, '.html')}`, file: f, isBlog: true }))]

for (const { route, file, isBlog } of allPages) {
  const label = route
  if (!fs.existsSync(file)) {
    check(`${label} page exists`, false, file)
    continue
  }
  const html = fs.readFileSync(file, 'utf8')
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? ''
  const description = meta(html, 'name', 'description')
  const ogTitle = meta(html, 'property', 'og:title')
  const ogDesc = meta(html, 'property', 'og:description')
  const ogImage = meta(html, 'property', 'og:image')
  const twitterTitle = meta(html, 'name', 'twitter:title')
  const twitterCard = meta(html, 'name', 'twitter:card')
  const canonical = linkHref(html, 'canonical')
  const h1s = html.match(/<h1[\s>]/gi) ?? []
  const ldMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i)

  check(`${label} title`, title.length > 0)
  check(`${label} description`, !!description && description.length >= 40)
  check(`${label} og:title matches title`, ogTitle === title, `${ogTitle} vs ${title}`)
  check(`${label} twitter:title matches title`, twitterTitle === title)
  check(`${label} og:description matches`, ogDesc === description)
  check(`${label} twitter card is summary_large_image`, twitterCard === 'summary_large_image')
  check(`${label} canonical`, canonical === `${ORIGIN}${route === '/' ? '/' : route}`, canonical ?? 'missing')
  check(`${label} og:image absolute`, !!ogImage && ogImage === `${ORIGIN}/og-image.png`)
  check(`${label} single h1`, h1s.length === 1, `found ${h1s.length}`)
  check(`${label} skip link`, /href="#main-content"/.test(html) && /id="main-content"/.test(html))
  check(`${label} JSON-LD parses`, (() => {
    if (!ldMatch) return false
    try {
      const data = JSON.parse(ldMatch[1])
      const graph = data['@graph'] ?? []
      const types = graph.map((item) => item['@type'])
      return types.includes('WebSite') && types.includes('SoftwareApplication')
    } catch {
      return false
    }
  })())
  check(`${label} img alt`, ![...html.matchAll(/<img\b[^>]*>/gi)].some((m) => !/\balt=/i.test(m[0])))

  if (isBlog) {
    check(`${label} article og:type`, meta(html, 'property', 'og:type') === 'article')
    check(`${label} article published_time`, !!meta(html, 'property', 'article:published_time'))
    check(`${label} BlogPosting JSON-LD`, !!ldMatch && /"@type":"BlogPosting"/.test(ldMatch[1]))
  } else if (['/features', '/formats', '/extraction', '/use-cases', '/benchmarks', '/blog', '/rust', '/ruby', '/python', '/typescript', '/security', '/determinism', '/compatibility', '/cli', '/changelog', '/faq', '/demo'].includes(route)) {
    check(`${label} aria-current page`, /aria-current="page"/.test(html))
  }
}

check('og-image.png exists', fs.existsSync(path.join(DIST, 'og-image.png')))
check('rss.xml exists', fs.existsSync(path.join(DIST, 'rss.xml')))
if (fs.existsSync(path.join(DIST, 'rss.xml'))) {
  const rss = fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf8')
  check('rss.xml is RSS with items', /^<\?xml/.test(rss) && /<rss version="2\.0"/.test(rss) && (rss.match(/<item>/g) ?? []).length >= 9)
  check('rss.xml self link', rss.includes(`${ORIGIN}/rss.xml`))
}

const sitemapPath = path.join(DIST, 'sitemap-0.xml')
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8')
  for (const redirect of REDIRECT_PAGES) {
    check(`sitemap excludes ${redirect}`, !sitemap.includes(`<loc>${ORIGIN}${redirect}</loc>`))
  }
  for (const route of CANONICAL_PAGES) {
    check(`sitemap includes ${route}`, sitemap.includes(`<loc>${ORIGIN}${route === '/' ? '/' : route}</loc>`))
  }
} else {
  check('sitemap-0.xml exists', false)
}

const css = fs.readdirSync(path.join(DIST, '_astro'))
  .filter((f) => f.endsWith('.css'))
  .map((f) => fs.readFileSync(path.join(DIST, '_astro', f), 'utf8'))
  .join('\n')
check('reduced-motion CSS', css.includes('prefers-reduced-motion'))
check('skip-link CSS', css.includes('.skip-link'))
check('focus-visible styles', css.includes('focus-visible'))

for (const redirect of REDIRECT_PAGES) {
  const file = fileForRoute(redirect)
  check(`redirect page ${redirect}`, fs.existsSync(file) && /http-equiv="refresh"/i.test(fs.readFileSync(file, 'utf8')))
}

console.log(`\nSite quality: ${passed} passed, ${failed} failed`)
process.exit(failed > 0 ? 1 : 0)
