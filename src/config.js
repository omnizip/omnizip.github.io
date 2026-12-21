// Site configuration
export const config = {
  // Base URL for the site
  baseUrl: 'https://www.omnizip.org',

  // Documentation URLs
  docs: {
    omnizip: 'https://www.omnizip.org/ruby/omnizip',
    rust: 'https://github.com/omnizip/omnizip-rs',
    python: 'https://github.com/omnizip/omnizip-py#readme',
    ts: 'https://github.com/omnizip/omnizip-ts#readme',
  },

  // Internal site routes
  routes: {
    rust: '/rust',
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
    title: 'Omnizip',
    description: 'Pure Ruby and pure Rust compression libraries with zero native dependencies. Supports 7z, ZIP, RAR, TAR, ISO, XZ, GZIP, BZIP2, ZSTD, Brotli and more.',
    keywords: ['ruby', 'rust', 'compression', 'archive', '7z', 'zip', 'rar', 'tar', 'gzip', 'bzip2', 'lzma', 'zstd', 'brotli', 'pure ruby', 'pure rust'],
  },
}

export default config
