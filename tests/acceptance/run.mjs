#!/usr/bin/env node
// Acceptance suite for omnizip.github.io — issue #10.
//
// Zero npm dependencies (node:http, node:fs, node:path, node:child_process
// only) so it runs on a bare CI runner:
//
//   node tests/acceptance/run.mjs [--no-build]
//   SKIP_BUILD=1 node tests/acceptance/run.mjs   # reuse existing dist/
//
// It serves dist/ over node:http with GitHub Pages semantics (directory
// index files, 404.html fallback for unknown paths), records PASS/FAIL
// lines, and ends with "Summary: N/N passed".
//
// Two modes, auto-detected from dist/ after the build:
//
//   static — the migrated site: every route is a prerendered HTML file.
//            Each route must serve HTTP 200 with a non-empty <title> and
//            every content marker present in the served HTML text.
//   spa    — the baseline Vue SPA: only index.html + 404.html + assets
//            exist. "/" serves 200; deep routes serve 404.html (GitHub
//            Pages behavior) whose ?path= script bounces into the SPA, and
//            the route content lives in the code-split JS chunks, which
//            must contain the markers. This proves beforehand that the
//            content which must survive the migration really existed.
//
// Content markers are real strings a reader sees (derived from
// src/views/*.vue and src/content/blog/*.md) — never router/config-only
// strings — so the same list passes on both stacks.

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { validateOutput } from 'newsmlg2'

const ROOT_DIR = path.resolve(path.dirname(process.argv[1]), '..', '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')

const args = new Set(process.argv.slice(2))
const skipBuild = args.has('--no-build') || process.env.SKIP_BUILD === '1'

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
}

const ROUTES = [
  {
    path: '/',
    markers: [
      'Same bytes everywhere.',
      'One engine for every format and runtime.',
      'Why Omnizip?',
      'One engine, four runtimes',
      'Every format in the normal layer',
      'Built for teams that cannot afford surprise bytes',
      'Proof, not promises',
    ],
  },
  {
    path: '/features',
    markers: [
      'Built around one promise',
      'same bytes everywhere.',
      'The same implementation, not four ports',
      'Recursive extraction is its own feature',
      'What we do not claim',
      'Speed against libarchive is not yet measured.',
    ],
  },
  {
    path: '/formats',
    markers: [
      'Cross-runtime formats',
      'How the format layer works',
      'The same format access in every runtime',
      'Microsoft and legacy formats',
    ],
  },
  {
    path: '/extraction',
    markers: [
      'Cross-runtime extraction',
      'Recursive extraction for archives inside archives.',
      'the same signature, all the way down',
      'Bounded descent',
      'One operation, four runtimes',
    ],
  },
  {
    path: '/rust',
    markers: [
      'Every codec. Every format.',
      'Pure Rust. Zero unsafe.',
      'round trip: ok',
      'No unsafe in the engine crate',
      'Format catalog',
      'Why not a focused crate?',
    ],
  },
  {
    path: '/ruby',
    markers: [
      'Ruby runtime',
      'The Ruby binding to the same deterministic Rust engine behind Rust, Python and',
      'Pure-Ruby fallback everywhere',
      'Ractor-safe architecture',
      'Why not Ruby',
    ],
  },
  {
    path: '/python',
    markers: [
      'Python runtime',
      'The Python binding to the same deterministic Rust engine behind Rust, Ruby and',
      'Precompiled abi3 wheels',
      'One package, full engine',
      'Why not the Python standard library?',
    ],
  },
  {
    path: '/typescript',
    markers: [
      'TypeScript runtime',
      'The same deterministic Rust engine compiled to WebAssembly.',
      'One entry point, full engine',
      'extraction.extractRecursive',
      'Why not node:zlib or CompressionStream?',
    ],
  },
  {
    path: '/compare',
    markers: [
      'Capabilities, not rankings',
      'What Omnizip covers that other tools leave to you',
      'Speed and memory vs libarchive',
      'Compared with stdlibs and other Rust crates',
      'The 2026–2027 archive landscape',
      'Reference tools keep moving',
      'What we still have to prove',
      'The difference is the combination',
    ],
  },
  {
    path: '/use-cases',
    markers: [
      'What the engine is for',
      'One deterministic engine, four concrete jobs',
      'One deterministic engine, four concrete jobs',
      'A stable identity should not move when the job moves',
      'Installers contain archives that contain fonts',
      'CAB, CHM, HLP, LIT and friends belong in the same library',
      'Ship the same engine in the server, the CLI and the browser',
      'Reproducible builds and CI',
      'Extracting untrusted archives',
    ],
  },
  {
    path: '/migrate',
    markers: [
      'One package replaces the pieces',
      'Migrate from Cabriolet, Excavate or rubyzip',
      'Cabriolet (Ruby)',
      'Excavate (Ruby)',
      'rubyzip (Ruby)',
    ],
  },
  {
    path: '/docs',
    markers: [
      'Documentation map',
      'Runtime guides',
      'Guides and references',
      'Install',
    ],
  },
  {
    path: '/security',
    markers: [
      'Memory-safe parsing and defensive extraction',
      'Memory-safe core',
      'Extraction defaults',
      'Reporting a vulnerability',
      'Security advisories and CVE response',
      'Software bill of materials and release provenance',
      'Current assurance status and roadmap',
    ],
  },
  {
    path: '/determinism',
    markers: [
      'Cross-runtime determinism vectors',
      'How it is generated',
      '66875285f450b5222fb9449d4e71f0fb28d7f92d46e7126ef80844ae3dc2e072',
      'download determinism-vectors.json',
      'Measured matrix across Linux, macOS and Windows',
      'download determinism-matrix-2027-01-01.json',
    ],
  },
  {
    path: '/compatibility',
    markers: [
      'What each runtime exposes',
      'Known boundaries',
      'Legacy Microsoft formats',
      'Recursive extraction',
      'Measured interoperability matrix',
      'download interop-matrix-2027-01-01.json',
    ],
  },
  {
    path: '/cli',
    markers: [
      'One binary, every format',
      'Build from source',
      'Core commands',
    ],
  },
  {
    path: '/changelog',
    markers: [
      'What changed recently',
      '0.21.160 / Ruby 0.4.61',
      '0.21.159 / Ruby 0.4.60',
    ],
  },
  {
    path: '/faq',
    markers: [
      'Questions teams ask before adopting Omnizip',
      'What is Omnizip?',
      'How do I report a security issue?',
    ],
  },
  {
    path: '/benchmarks',
    markers: [
      'Every codec against the',
      'reference tools',
      'All codecs vs the competition',
      'Audio: FLAC vs libFLAC',
      'Scope and what is not yet measured',
      'No claim in this release says Omnizip generally beats libarchive on speed or memory.',
      'download benchmarks-2026-12-21.json',
    ],
  },
  {
    path: '/demo',
    markers: [
      'Extract and compress without uploading',
      'Try it',
      'What this proves',
      'In-browser demo',
    ],
  },
  {
    path: '/blog',
    markers: [
      'compression workshop',
      'Announcements, benchmark write-ups and format deep-dives from the team',
      'building one deterministic engine in Rust and its Ruby, Python and TypeScript bindings',
    ],
  },
  {
    path: '/blog/',
    markers: [
      'The blog index is at',
    ],
  },
  // The blog posts — title + body strings from src/content/blog/*.md
  {
    path: '/blog/2027-01-01-year-in-review',
    markers: [
      'The Omnizip team wishes the community a happy New Year and summarizes the progress of 2026',
      'The year 2026 has unified one compression engine for every runtime',
      'The codec and format work of 2026 has reached reference-level ratios and added streaming paths',
      'The verification and security program has made proof part of the project at the start of 2027',
      'The project starts 2027 with explicit boundaries and published limits',
      'The Omnizip team thanks the community and wishes a happy New Year',
      'The product and source links are listed below',
    ],
  },
  {
    path: '/blog/2025-12-24-omnizip-introduction',
    markers: [
      'Omnizip has introduced one compression engine',
      'Applications often depend on system compression tools',
      'One package per runtime provides the engine',
      'The packages and source repositories are listed below',
    ],
  },
  {
    path: '/blog/2026-01-15-cabriolet-availability',
    markers: [
      'Omnizip has added support for cabinet, compiled help',
      'Cabinet, help, eBook and installer archive formats remain in use',
      'Omnizip reads and writes eight archive and help format families',
      'The product and source links are listed below',
    ],
  },
  {
    path: '/blog/2026-02-25-excavate-adoption',
    markers: [
      'Omnizip has added recursive extraction',
      'Font package installation exposes nested packaging',
      'The four bindings expose the extractor',
      'The product and source links are listed below',
    ],
  },
  {
    path: '/blog/2026-08-23-omnizip-rs-announcement',
    markers: [
      'The omnizip crate provides compression codecs and archive formats',
      'The omnizip crate contains 40 feature-gated modules',
      'Determinism is enforced by tests and content-addressed consumers',
      'Rust 1.85 as its minimum supported version',
    ],
  },
  {
    path: '/blog/2026-12-20-one-omnizip',
    markers: [
      'Omnizip has consolidated the Rust engine',
      'The Rust engine is shipped precompiled inside each package',
      'The Rust engine runs first and the pure-language implementation is the fallback',
      'Existing code migrates by renaming gems',
      'The former standalone packages remain installable',
    ],
  },
  {
    path: '/blog/2026-12-21-all-codec-benchmarks',
    markers: [
      'The benchmark suite measures Omnizip codecs against reference compression tools',
      'The audio measurement compares the FLAC encoder with libFLAC',
      'The per-file results cover the LZMA, Zstandard',
      'Reference tools exist for some codecs and not for others',
      'PPMd7 became a port of the 7-Zip Ppmd7 model',
    ],
  },
  {
    path: '/blog/2026-12-24-codecs-reach-parity',
    markers: [
      'Omnizip has added streaming archive readers',
      'Deflate64 creation matches 7-Zip 26.00 output',
      'Resumable raw DEFLATE decoding provides checkpoints',
      'Streaming readers process TAR, ZIP, gzip and raw DEFLATE',
      'The FLAC encoder has been measured against libFLAC',
      'smoothstep Tukey(0.5)',
      'right-side stereo streams',
      'XZ streams declare and honour their dictionary sizes',
      'lzma2_dict_size_from_prop',
      'The Brotli decoder rejects truncated streams',
      'mlen = 45057',
      'dictionary_lookup',
    ],
  },
  {
    path: '/blog/2026-12-29-ppmd7-glza-lzma-warm-start',
    markers: [
      'Omnizip has added 7-Zip PPMd7 support',
      'PPMd7 matches the 7-Zip Ppmd7 format',
      'GLZA encodes at approximately 1.8 MiB/s',
      'LZMA2 and XZ support preset dictionaries',
      '0.21.153',
    ],
  },
  {
    path: '/blog/2026-12-31-brotli-large-window-wasm-lzma',
    markers: [
      'Omnizip has added large-window Brotli encoding',
      'Large-window Brotli encoding supports window sizes',
      'The opt-in fast LZMA warm-start mode reduces priming work',
      'WebAssembly (wasm32) builds execute codec paths',
      'Zstandard compression is faster and matches reference ratios',
      'The release line also fixes a Brotli large-window block-switch defect',
      '+0.32%',
      '0.21.160',
    ],
  },
]

// Legacy bare-repo paths and retired product routes that must resolve to their target.
// The /blog entries are folded posts: the note now lives as a section of the post
// that replaced it, and the old URL must keep serving a redirect to that section
// (checked with its fragment below, so a stale anchor fails the suite).
const REDIRECTS = [
  { from: '/omnizip', to: '/ruby' },
  { from: '/ruby/omnizip', to: '/ruby' },
  { from: '/ruby/formats', to: '/formats' },
  { from: '/ruby/extraction', to: '/extraction' },
  { from: '/cabriolet', to: '/formats' },
  { from: '/excavate', to: '/extraction' },
  { from: '/ruby/cabriolet', to: '/formats' },
  { from: '/ruby/excavate', to: '/extraction' },
  {
    from: '/blog/2026-12-12-rust-accelerated-gems',
    to: '/blog/2026-12-20-one-omnizip#the-rust-engine-is-shipped-precompiled-inside-each-package',
  },
  {
    from: '/blog/2026-12-24-brotli-truncated-stream-fix',
    to: '/blog/2026-12-24-codecs-reach-parity#the-brotli-decoder-rejects-truncated-streams',
  },
  {
    from: '/blog/2026-12-24-deflate64-parity-and-streaming',
    to: '/blog/2026-12-24-codecs-reach-parity#deflate64-creation-matches-7-zip-2600-output-on-the-measured-corpus',
  },
  {
    from: '/blog/2026-12-24-flac-parity',
    to: '/blog/2026-12-24-codecs-reach-parity#the-flac-encoder-has-been-measured-against-libflac',
  },
  {
    from: '/blog/2026-12-24-xz-dictionary-property',
    to: '/blog/2026-12-24-codecs-reach-parity#xz-streams-declare-and-honour-their-dictionary-sizes',
  },
  {
    from: '/blog/2026-12-25-december-roundup',
    to: '/blog/2026-12-24-codecs-reach-parity#the-release-line-also-changes-the-ruby-binding-and-dependency-selection',
  },
  {
    from: '/blog/2026-12-28-bounded-memory-streaming',
    to: '/blog/2026-12-24-codecs-reach-parity#the-gzip-encoder-and-zstandard-decoder-operate-within-bounded-memory',
  },
  {
    from: '/blog/2026-12-30-lz4-lz4hc-libdeflate-parity',
    to: '/blog/2026-12-31-brotli-large-window-wasm-lzma#the-lz4-lz4hc-and-libdeflate-encoders-have-been-measured-against-reference-tools',
  },
  {
    from: '/blog/2026-12-31-zstd-libdeflate-parity',
    to: '/blog/2026-12-31-brotli-large-window-wasm-lzma#zstandard-compression-is-faster-and-matches-reference-ratios',
  },
  {
    from: '/blog/2026-12-31-brotli-large-window-block-switch-fix',
    to: '/blog/2026-12-31-brotli-large-window-wasm-lzma#the-release-line-also-fixes-a-brotli-large-window-block-switch-defect',
  },
]

const UNKNOWN_PATH = '/this-route-does-not-exist-acceptance-check'

let passed = 0
let failed = 0

function recordPass(label, detail = '') {
  passed += 1
  console.log(`PASS  ${label}${detail ? ` — ${detail}` : ''}`)
}

function recordFail(label, detail = '') {
  failed += 1
  console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ''}`)
}

function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&minus;/g, '−')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  return match ? htmlToText(match[1]) : ''
}

function walkFiles(dir, extFilter = null) {
  if (!fs.existsSync(dir)) return []
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extFilter))
    } else if (!extFilter || full.endsWith(extFilter)) {
      results.push(full)
    }
  }
  return results
}

function readAllByExt(ext) {
  return walkFiles(DIST_DIR, ext)
    .map((f) => fs.readFileSync(f, 'utf8'))
    .join('\n')
}

let jsAssetsCache = null
function jsAssets() {
  if (jsAssetsCache === null) jsAssetsCache = readAllByExt('.js')
  return jsAssetsCache
}

function read404Html() {
  const notFoundPath = path.join(DIST_DIR, '404.html')
  if (fs.existsSync(notFoundPath) && fs.statSync(notFoundPath).isFile()) {
    return fs.readFileSync(notFoundPath, 'utf8')
  }
  return null
}

function missingMarkers(markers, haystack) {
  const missing = markers.filter((m) => !haystack.includes(m))
  if (missing.length === 0) return null
  return `missing content markers: ${missing.map((m) => JSON.stringify(m)).join(', ')}`
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function resolveDistFile(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0])
  const rel = cleanPath.replace(/^\/+/, '')

  const candidates = []
  if (rel === '') {
    candidates.push(path.join(DIST_DIR, 'index.html'))
  } else {
    candidates.push(path.join(DIST_DIR, rel))
    candidates.push(path.join(DIST_DIR, `${rel}.html`))
    candidates.push(path.join(DIST_DIR, rel, 'index.html'))
  }

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate)
    if (!resolved.startsWith(DIST_DIR)) continue
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return { filePath: resolved, status: 200 }
    }
  }

  const notFoundPath = path.join(DIST_DIR, '404.html')
  if (fs.existsSync(notFoundPath) && fs.statSync(notFoundPath).isFile()) {
    return { filePath: notFoundPath, status: 404 }
  }

  return { filePath: null, status: 404 }
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const { filePath, status } = resolveDistFile(req.url || '/')
      if (!filePath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Not Found')
        return
      }
      const ext = path.extname(filePath).toLowerCase()
      const contentType = MIME_TYPES[ext] || 'application/octet-stream'
      res.writeHead(status, { 'Content-Type': contentType })
      fs.createReadStream(filePath).pipe(res)
    })

    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` })
    })
  })
}

async function runBuildCheck() {
  if (skipBuild) {
    if (fs.existsSync(DIST_DIR)) {
      if (!fs.existsSync(path.join(DIST_DIR, 'news-data', 'newsml.xml'))) {
        recordFail('build', 'dist/news-data/newsml.xml is missing')
        return false
      }
      recordPass('build', 'skipped (--no-build / SKIP_BUILD=1), reusing existing dist/')
      return true
    }
    recordFail('build', 'skipped build requested, but dist/ does not exist')
    return false
  }

  const result = spawnSync('npm', ['run', 'build'], {
    cwd: ROOT_DIR,
    stdio: 'pipe',
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })

  if (result.status === 0 && fs.existsSync(DIST_DIR)) {
    if (!fs.existsSync(path.join(DIST_DIR, 'news-data', 'newsml.xml'))) {
      recordFail('build', 'npm run build succeeded, but dist/news-data/newsml.xml is missing')
      return false
    }
    recordPass('build', 'npm run build succeeded')
    return true
  }

  const stderr = (result.stderr || result.stdout || '').trim().split('\n').slice(-10).join('\n')
  recordFail('build', `npm run build exited with ${result.status}\n${stderr}`)
  return false
}

// ---------------------------------------------------------------------------
// Mode detection — auto-detected from dist/ after the build.
// A route has static output if dist/<route>.html or dist/<route>/index.html
// exists. ANY such file means the migrated (prerendered) site; none means the
// baseline client-rendered SPA. If the migration left a route behind while
// others are static, static mode still wins so the failures point at exactly
// the missing route instead of at a missing SPA bounce script.
// ---------------------------------------------------------------------------

function hasStaticOutput(urlPath) {
  const rel = urlPath.replace(/^\/+/, '')
  return (
    fs.existsSync(path.join(DIST_DIR, `${rel}.html`)) ||
    fs.existsSync(path.join(DIST_DIR, rel, 'index.html'))
  )
}

function detectMode() {
  const deepRoutes = ROUTES.filter((r) => r.path !== '/')
  const found = deepRoutes.filter((r) => hasStaticOutput(r.path)).map((r) => r.path)
  return found.length > 0 ? { mode: 'static', found } : { mode: 'spa', found: [] }
}

// ---------------------------------------------------------------------------
// static mode — the migrated site (the real gate): every route is a real
// prerendered file: HTTP 200 + non-empty <title> + markers in served HTML.
// ---------------------------------------------------------------------------

async function checkStaticRoute(baseUrl, route) {
  const label = `route ${route.path}`
  try {
    const res = await fetch(`${baseUrl}${route.path}`)
    if (res.status !== 200) {
      recordFail(label, `expected HTTP 200, got ${res.status}`)
      return
    }
    const html = await res.text()
    const title = extractTitle(html)
    if (!title) {
      recordFail(label, 'missing or empty <title>')
      return
    }
    const markerProblem = missingMarkers(route.markers, htmlToText(html))
    if (markerProblem) {
      recordFail(label, markerProblem)
      return
    }
    recordPass(label, `200, title="${title}", ${route.markers.length}/${route.markers.length} markers`)
  } catch (err) {
    recordFail(label, err.message)
  }
}

async function checkStaticRedirect(baseUrl, redirect) {
  const label = `redirect ${redirect.from} → ${redirect.to}`
  try {
    const res = await fetch(`${baseUrl}${redirect.from}`)
    if (res.status !== 200) {
      recordFail(
        label,
        `expected a redirect/alias page serving HTTP 200 at ${redirect.from}, got ${res.status} — ` +
          'the legacy path no longer resolves to its target'
      )
      return
    }
    const html = await res.text()

    // Redirect page (meta refresh / location.replace / canonical) pointing
    // at the target — follow it and require the target to serve.
    if (html.includes(redirect.to)) {
      const [targetPath, fragment] = redirect.to.split('#')
      const targetRes = await fetch(`${baseUrl}${targetPath}`)
      if (targetRes.status !== 200) {
        recordFail(label, `page points at ${redirect.to}, but the target returned ${targetRes.status}`)
        return
      }
      // A folded post redirects to a section of the post that replaced it:
      // the anchor has to exist in the built target page, or the reader is
      // silently dropped at the top instead of on the content they came for.
      if (fragment) {
        const targetHtml = await targetRes.text()
        if (!targetHtml.includes(`id="${fragment}"`)) {
          recordFail(label, `target page has no id="${fragment}" to scroll to`)
          return
        }
      }
      recordPass(
        label,
        `200, redirects to ${redirect.to} (target serves 200${fragment ? ', anchor present' : ''})`,
      )
      return
    }

    // Alias page: serves the target's content directly.
    const targetRoute = ROUTES.find((r) => r.path === redirect.to)
    const text = htmlToText(html)
    if (targetRoute && targetRoute.markers.every((m) => text.includes(m))) {
      recordPass(label, `200, alias page serving ${redirect.to} content`)
      return
    }

    recordFail(
      label,
      `no redirect to "${redirect.to}" and target content markers not found on the page`
    )
  } catch (err) {
    recordFail(label, err.message)
  }
}

// ---------------------------------------------------------------------------
// spa mode — this baseline: deep routes have no static file, GitHub Pages
// serves 404.html (whose ?path= script bounces into the SPA), and route
// content lives in the code-split JS chunks under dist/assets/.
// ---------------------------------------------------------------------------

async function checkSpaRoute(baseUrl, route) {
  const label = `route ${route.path}`
  try {
    const res = await fetch(`${baseUrl}${route.path}`)
    const notFound404 = read404Html()

    if (route.path === '/') {
      if (res.status !== 200) {
        recordFail(label, `expected HTTP 200, got ${res.status}`)
        return
      }
      const html = await res.text()
      const title = extractTitle(html)
      if (!title) {
        recordFail(label, 'missing or empty <title>')
        return
      }
      const markerProblem = missingMarkers(route.markers, jsAssets())
      if (markerProblem) {
        recordFail(label, markerProblem)
        return
      }
      recordPass(label, `200, title="${title}", markers present in built JS`)
      return
    }

    // Deep route in the baseline SPA: no static file exists, so GitHub Pages
    // serves 404.html (status 404) which bounces to /?path=...
    if (res.status !== 404) {
      recordFail(label, `expected HTTP 404 (no static file in baseline SPA), got ${res.status}`)
      return
    }
    const body = await res.text()
    if (!notFound404 || body !== notFound404) {
      recordFail(label, 'response did not serve dist/404.html')
      return
    }
    const title = extractTitle(body)
    if (!title) {
      recordFail(label, 'dist/404.html has no <title>')
      return
    }
    const markerProblem = missingMarkers(route.markers, jsAssets())
    if (markerProblem) {
      recordFail(label, markerProblem)
      return
    }
    recordPass(label, `404 via 404.html, title="${title}", markers present in built JS`)
  } catch (err) {
    recordFail(label, err.message)
  }
}

async function checkSpaRedirect(baseUrl, redirect) {
  const label = `redirect ${redirect.from} → ${redirect.to}`
  try {
    const res = await fetch(`${baseUrl}${redirect.from}`)
    const notFound404 = read404Html()
    if (res.status !== 404) {
      recordFail(label, `expected HTTP 404 (no static file in baseline SPA), got ${res.status}`)
      return
    }
    const body = await res.text()
    if (!notFound404 || body !== notFound404) {
      recordFail(label, 'response did not serve dist/404.html')
      return
    }
    // The redirect itself is client-side (vue-router): the mapping must be
    // in the built bundle.
    const mapping = new RegExp(
      `path:\\s*["']${escapeRegExp(redirect.from)}["']\\s*,\\s*redirect:\\s*["']${escapeRegExp(redirect.to)}["']`
    )
    if (!mapping.test(jsAssets())) {
      recordFail(label, `client redirect mapping ${redirect.from} → ${redirect.to} not found in built JS`)
      return
    }
    recordPass(label, `404 via 404.html; client redirect ${redirect.from} → ${redirect.to} present in built JS`)
  } catch (err) {
    recordFail(label, err.message)
  }
}

// ---------------------------------------------------------------------------
// Light + dark — per mode.
// ---------------------------------------------------------------------------

async function runThemeChecks(baseUrl, mode) {
  // 1. Dark-theme selectors in the built output (.dark or [data-theme="dark"])
  try {
    const darkSelectorRe = /(\.dark\b|\[data-theme\s*=\s*["']?dark["']?\])/
    let matchedSource = null

    for (const file of walkFiles(DIST_DIR, '.css')) {
      if (darkSelectorRe.test(fs.readFileSync(file, 'utf8'))) {
        matchedSource = path.relative(ROOT_DIR, file)
        break
      }
    }

    if (!matchedSource) {
      for (const file of walkFiles(DIST_DIR, '.html')) {
        const content = fs.readFileSync(file, 'utf8')
        const styles = [...content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
        if (styles.some((m) => darkSelectorRe.test(m[1]))) {
          matchedSource = `${path.relative(ROOT_DIR, file)} (<style>)`
          break
        }
      }
    }

    if (matchedSource) {
      recordPass('theme: dark CSS', `dark theme selector found in ${matchedSource}`)
    } else {
      recordFail('theme: dark CSS', 'no .dark or [data-theme="dark"] selector found in built CSS')
    }
  } catch (err) {
    recordFail('theme: dark CSS', err.message)
  }

  // 2. Theme toggle control — static mode: rendered in <header>;
  //    spa mode: the toggle exists in the built JS bundle.
  try {
    if (mode === 'static') {
      const res = await fetch(`${baseUrl}/`)
      const html = await res.text()
      const headerMatch = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)
      const headerHtml = headerMatch ? headerMatch[0] : ''
      const hasToggle =
        Boolean(headerHtml) &&
        (/theme-toggle/i.test(headerHtml) ||
          /aria-label=["'][^"']*(?:dark|light|theme)[^"']*["']/i.test(headerHtml))
      if (hasToggle) {
        recordPass('theme: toggle in header', 'theme toggle control found in <header>')
      } else {
        recordFail('theme: toggle in header', 'no theme toggle control found in <header>')
      }
    } else {
      const js = jsAssets()
      const hasToggle = /theme-toggle/.test(js) || /Switch to (dark|light) mode/.test(js)
      if (hasToggle) {
        recordPass('theme: toggle in JS bundle', 'theme toggle present in built JS assets')
      } else {
        recordFail('theme: toggle in JS bundle', 'theme toggle string not found in dist/assets/*.js')
      }
    }
  } catch (err) {
    recordFail(mode === 'static' ? 'theme: toggle in header' : 'theme: toggle in JS bundle', err.message)
  }
}

// ---------------------------------------------------------------------------
// Unknown path → 404 serving dist/404.html (both modes).
// ---------------------------------------------------------------------------

async function runUnknownPathCheck(baseUrl) {
  const label = `route ${UNKNOWN_PATH} (404)`
  try {
    const notFound404 = read404Html()
    if (!notFound404) {
      recordFail(label, 'dist/404.html does not exist')
      return
    }
    const res = await fetch(`${baseUrl}${UNKNOWN_PATH}`)
    const body = await res.text()
    if (res.status !== 404) {
      recordFail(label, `expected HTTP 404, got ${res.status}`)
      return
    }
    if (body !== notFound404) {
      recordFail(label, 'response did not serve dist/404.html')
      return
    }
    recordPass(label, '404 status with dist/404.html fallback')
  } catch (err) {
    recordFail(label, err.message)
  }
}

// ---------------------------------------------------------------------------
// No committed build output.
// ---------------------------------------------------------------------------

function runGitTrackedBuildCheck() {
  const label = 'git: no committed build output'
  try {
    const tracked = execFileSync('git', ['ls-files', 'dist/', '.astro/', 'node_modules/'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    })
      .split(/\r?\n/)
      .filter(Boolean)

    if (tracked.length === 0) {
      recordPass(label, '0 tracked files under dist/, .astro/, node_modules/')
    } else {
      recordFail(label, `found tracked build files: ${tracked.slice(0, 10).join(', ')}`)
    }
  } catch (err) {
    recordFail(label, err.message)
  }
}

// ---------------------------------------------------------------------------
// NewsML-G2 spoke feed checks — issue #9.
// ---------------------------------------------------------------------------

function snapshotDir(dir) {
  const files = walkFiles(dir).sort()
  return new Map(files.map((f) => [path.relative(dir, f), fs.readFileSync(f)]))
}

function runNewsmlChecks() {
  const newsDataDir = path.join(DIST_DIR, 'news-data')
  const feedPath = path.join(newsDataDir, 'newsml.xml')
  const blogDir = path.join(ROOT_DIR, 'src', 'content', 'blog')

  const datedPosts = fs
    .readdirSync(blogDir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.(md|adoc)$/.test(f))
    .map((f) => f.replace(/\.(md|adoc)$/, ''))
    .sort()

  // 1. validateOutput returns []
  try {
    const errors = validateOutput(newsDataDir)
    if (errors.length === 0) {
      recordPass('newsml: validateOutput', '0 validation errors')
    } else {
      recordFail('newsml: validateOutput', errors.join('; '))
    }
  } catch (err) {
    recordFail('newsml: validateOutput', err.message)
  }

  // 2. One article package per dated post + one <newsItem> per post
  try {
    const feedXml = fs.readFileSync(feedPath, 'utf8')
    const itemCount = (feedXml.match(/<newsItem\b/g) || []).length
    const missingPackages = datedPosts.filter((slug) => {
      const pkgDir = path.join(newsDataDir, 'articles', slug)
      return (
        !fs.existsSync(path.join(pkgDir, 'newsml.xml')) ||
        !fs.existsSync(path.join(pkgDir, 'body.md'))
      )
    })

    if (itemCount === datedPosts.length && missingPackages.length === 0) {
      recordPass(
        'newsml: item & package count',
        `${itemCount} <newsItem>(s) and ${datedPosts.length} article package(s)`
      )
    } else {
      const reasons = []
      if (itemCount !== datedPosts.length) {
        reasons.push(`expected ${datedPosts.length} <newsItem>s, got ${itemCount}`)
      }
      if (missingPackages.length > 0) {
        reasons.push(`missing article package(s): ${missingPackages.join(', ')}`)
      }
      recordFail('newsml: item & package count', reasons.join('; '))
    }

    // 3. Every canonical equals https://www.omnizip.org/blog/<date>-<slug> and matching built page exists
    const canonicals = [...feedXml.matchAll(/<link\s+rel="irel:canonical"\s+href="([^"]+)"\s*\/>/g)].map(
      (m) => m[1]
    )
    const expectedCanonicals = datedPosts.map((slug) => `https://www.omnizip.org/blog/${slug}`)
    const canonicalSet = new Set(canonicals)
    const missingCanonicals = expectedCanonicals.filter((u) => !canonicalSet.has(u))
    const unexpectedCanonicals = canonicals.filter((u) => !expectedCanonicals.includes(u))
    const missingBuiltPages = datedPosts.filter(
      (slug) => !fs.existsSync(path.join(DIST_DIR, 'blog', `${slug}.html`))
    )

    if (
      canonicals.length === datedPosts.length &&
      missingCanonicals.length === 0 &&
      unexpectedCanonicals.length === 0 &&
      missingBuiltPages.length === 0
    ) {
      recordPass(
        'newsml: canonicals & built pages',
        `all ${canonicals.length} canonicals match https://www.omnizip.org/blog/<date>-<slug> and dist/blog/<date>-<slug>.html exists`
      )
    } else {
      const reasons = []
      if (missingCanonicals.length) reasons.push(`missing canonicals: ${missingCanonicals.join(', ')}`)
      if (unexpectedCanonicals.length) reasons.push(`unexpected canonicals: ${unexpectedCanonicals.join(', ')}`)
      if (missingBuiltPages.length) reasons.push(`missing built pages: ${missingBuiltPages.join(', ')}`)
      recordFail('newsml: canonicals & built pages', reasons.join('; '))
    }
  } catch (err) {
    recordFail('newsml: feed inspection', err.message)
  }

  // 4. Re-emitting produces byte-identical output
  try {
    const before = snapshotDir(newsDataDir)
    const res = spawnSync('node', ['scripts/emit-newsml.mjs'], {
      cwd: ROOT_DIR,
      stdio: 'pipe',
      encoding: 'utf8',
    })
    if (res.status !== 0) {
      recordFail('newsml: deterministic re-emit', `emit-newsml.mjs exited ${res.status}: ${res.stderr}`)
      return
    }
    const after = snapshotDir(newsDataDir)
    const beforeKeys = [...before.keys()]
    const afterKeys = [...after.keys()]
    const sameKeys =
      beforeKeys.length === afterKeys.length && beforeKeys.every((k, i) => k === afterKeys[i])
    const diffFiles = sameKeys
      ? beforeKeys.filter((k) => !before.get(k).equals(after.get(k)))
      : ['file list mismatch']

    if (sameKeys && diffFiles.length === 0) {
      recordPass('newsml: deterministic re-emit', `${beforeKeys.length} file(s) byte-identical`)
    } else {
      recordFail('newsml: deterministic re-emit', `non-deterministic output: ${diffFiles.join(', ')}`)
    }
  } catch (err) {
    recordFail('newsml: deterministic re-emit', err.message)
  }

  // 5. Folded posts stay out of the feed and the sitemap: their content now
  //    lives in the post that replaced them, and their URL is a redirect
  //    (asserted by the redirect loop above), never a 404 and never a second
  //    copy of the story.
  try {
    const feedXml = fs.readFileSync(feedPath, 'utf8')
    const sitemapXml = fs
      .readdirSync(DIST_DIR)
      .filter((f) => /^sitemap-\d+\.xml$/.test(f))
      .map((f) => fs.readFileSync(path.join(DIST_DIR, f), 'utf8'))
      .join('\n')
    const folded = REDIRECTS.filter((r) => r.from.startsWith('/blog/'))
    const leaks = folded.flatMap((r) => {
      const where = []
      if (feedXml.includes(r.from)) where.push('newsml.xml')
      if (sitemapXml.includes(r.from)) where.push('sitemap')
      return where.length ? `${r.from} in ${where.join(' and ')}` : []
    })
    if (folded.length === 0) {
      recordPass('newsml: folded posts absent', 'no folded posts declared')
    } else if (leaks.length === 0) {
      recordPass(
        'newsml: folded posts absent',
        `${folded.length} folded post URL(s) in neither the feed nor the sitemap`,
      )
    } else {
      recordFail('newsml: folded posts absent', leaks.join('; '))
    }
  } catch (err) {
    recordFail('newsml: folded posts absent', err.message)
  }
}

// ---------------------------------------------------------------------------

async function main() {
  console.log('Running acceptance tests...\n')

  const buildOk = await runBuildCheck()

  if (buildOk) {
    const { mode, found } = detectMode()
    if (mode === 'static') {
      console.log(
        `Detected mode: static — prerendered per-route output found in dist/ (${found
          .slice(0, 3)
          .join(', ')}${found.length > 3 ? ', …' : ''})\n`
      )
    } else {
      console.log(
        'Detected mode: spa — no per-route static files in dist/; client-rendered SPA baseline\n'
      )
    }

    const { server, baseUrl } = await startStaticServer()
    try {
      if (mode === 'static') {
        for (const route of ROUTES) await checkStaticRoute(baseUrl, route)
        for (const redirect of REDIRECTS) await checkStaticRedirect(baseUrl, redirect)
      } else {
        // The GitHub Pages bounce: 404.html restores the original path via
        // /?path=... before the router boots. Assert it exists once here;
        // every deep-route check below then serves this exact file.
        try {
          const notFound404 = read404Html()
          if (notFound404 && notFound404.includes('?path=')) {
            recordPass('404.html ?path= bounce script', 'present in dist/404.html')
          } else {
            recordFail('404.html ?path= bounce script', 'dist/404.html missing or has no ?path= bounce')
          }
        } catch (err) {
          recordFail('404.html ?path= bounce script', err.message)
        }
        for (const route of ROUTES) await checkSpaRoute(baseUrl, route)
        for (const redirect of REDIRECTS) await checkSpaRedirect(baseUrl, redirect)
      }

      await runThemeChecks(baseUrl, mode)
      await runUnknownPathCheck(baseUrl)
    } finally {
      await new Promise((resolve) => server.close(resolve))
    }

    runNewsmlChecks()
  }

  runGitTrackedBuildCheck()

  const total = passed + failed
  if (failed > 0) console.error(`\n${failed} check(s) failed`)
  console.log(`\nSummary: ${passed}/${total} passed`)
  process.exit(failed === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
