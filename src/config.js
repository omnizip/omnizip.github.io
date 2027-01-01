// Site configuration
export const config = {
  // Base URL for the site
  baseUrl: 'https://www.omnizip.org',

  // Current published release versions. Keep these in sync with the
  // runtime pages, changelog, New Year summary and demo via
  // `npm run check:versions`.
  release: {
    engine: '0.21.169',
    ruby: '0.4.69',
  },

  // Documentation URLs
  docs: {
    omnizip: '/ruby',
    rust: '/rust',
    python: '/python',
    ts: '/typescript',
  },

  // Internal site routes
  routes: {
    features: '/features',
    formats: '/formats',
    extraction: '/extraction',
    benchmarks: '/benchmarks',
    rust: '/rust',
    ruby: '/ruby',
    python: '/python',
    typescript: '/typescript',
    compare: '/compare',
    useCases: '/use-cases',
    migrate: '/migrate',
    docs: '/docs',
    security: '/security',
    compatibility: '/compatibility',
    cli: '/cli',
    changelog: '/changelog',
    faq: '/faq',
    blog: '/blog',
    blogOmnizipRs: '/blog/2026-08-23-omnizip-rs-announcement',
  },

  // GitHub URLs
  github: {
    omnizip: 'https://github.com/omnizip/omnizip',
    rust: 'https://github.com/omnizip/omnizip-rs',
    python: 'https://github.com/omnizip/omnizip-py',
    ts: 'https://github.com/omnizip/omnizip-ts',
    organization: 'https://github.com/omnizip',
  },

  // RubyGems
  rubygems: {
    omnizip: 'https://rubygems.org/gems/omnizip',
  },

  // Package registries (unified packages)
  packages: {
    pypi: 'https://pypi.org/project/omnizip/',
    npm: 'https://www.npmjs.com/package/omnizip',
  },

  // crates.io
  crates: {
    index: 'https://crates.io/crates/omnizip',
    omnizip: 'https://crates.io/crates/omnizip',
  },

  // docs.rs
  docsrs: {
    omnizip: 'https://docs.rs/omnizip',
  },

  // Ribose
  ribose: 'https://www.ribose.com',

  // Site metadata
  site: {
    title: 'Omnizip — One deterministic compression engine for every runtime',
    description:
      'One pure-Rust compression and archive engine behind Rust, Ruby, Python and TypeScript. Codecs, archive containers, legacy formats and recursive extraction with deterministic output and no external tools.',
    keywords: [
      'omnizip',
      'compression',
      'archive',
      'rust',
      'ruby',
      'python',
      'typescript',
      'deterministic compression',
      '7z',
      'zip',
      'rar',
      'tar',
      'cab',
      'chm',
      'extraction',
    ],
  },
}

export default config
