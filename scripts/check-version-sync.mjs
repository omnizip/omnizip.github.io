#!/usr/bin/env node
// Current-release version consistency check.
//
// Reads `config.release` and verifies every current-version surface
// (runtime pages, demo input, announcement/New Year summary, changelog
// top entry, benchmark header range) agrees. Historical posts and
// archived proof JSON keep their own release numbers and are excluded.
//
//   node scripts/check-version-sync.mjs

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { config } = await import(pathToFileURL(path.join(ROOT, 'src/config.js')).href)
const engine = config.release?.engine
const ruby = config.release?.ruby
const errors = []

if (!engine || !ruby) errors.push('src/config.js: release.engine and release.ruby are required')

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const checkExactVersions = (rel, pattern, expected) => {
  const text = read(rel)
  const seen = [...text.matchAll(pattern)].map((m) => m[0])
  if (seen.length === 0) errors.push(`${rel}: no ${expected} version reference found`)
  for (const v of seen) {
    if (v !== expected) errors.push(`${rel}: stale version ${v}, expected ${expected}`)
  }
}

const engineRe = /0\.21\.\d+/g
const rubyRe = /0\.4\.\d+/g

for (const rel of [
  'src/views/RustPage.vue',
  'src/pages/rust.astro',
  'src/pages/demo.astro',
  'src/content/blog/2026-08-23-omnizip-rs-announcement.md',
]) {
  checkExactVersions(rel, engineRe, engine)
}
const yearReview = read('src/content/blog/2027-01-01-year-in-review.md')
if (!yearReview.includes(`value: "${engine} / ${ruby}"`)) {
  errors.push(`src/content/blog/2027-01-01-year-in-review.md: stats value must be "${engine} / ${ruby}"`)
}
if (
  !yearReview.includes(
    `The latest published packages are \`omnizip\` ${engine} and the Ruby gem ${ruby}.`,
  )
) {
  errors.push(
    `src/content/blog/2027-01-01-year-in-review.md: latest published packages sentence must name ${engine} and ${ruby}`,
  )
}

const changelog = read('src/pages/changelog.astro')
const topRelease = changelog.match(/version:\s*'([^']+)'/)?.[1]
if (topRelease !== `${engine} / Ruby ${ruby}`) {
  errors.push(`src/pages/changelog.astro: top release is '${topRelease}', expected '${engine} / Ruby ${ruby}'`)
}

const benchmarks = read('src/pages/benchmarks.astro')
if (!benchmarks.includes(`0.21.138–${engine}`)) {
  errors.push(`src/pages/benchmarks.astro: codec table range must end at 0.21.138–${engine}`)
}

if (errors.length) {
  console.error(`Version sync FAILED:\n- ${errors.join('\n- ')}`)
  process.exit(1)
}
console.log(`Version sync OK: engine ${engine}, Ruby ${ruby}`)
