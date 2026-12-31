<template>
  <footer class="footer section-padding border-t border-light-border dark:border-dark-border">
    <div class="container-wide">
      <div class="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
        <!-- Brand -->
        <div class="md:col-span-2">
          <a href="/" class="inline-block mb-4">
            <div class="w-32">
              <Logo class="w-full h-auto" />
            </div>
          </a>
          <p class="text-light-muted dark:text-dark-muted text-sm max-w-md">
            One deterministic pure-Rust compression and archive engine behind Rust, Ruby,
            Python and TypeScript — codecs, archive containers, legacy formats and recursive
            extraction in one package, with no external tools or C libraries.
          </p>
        </div>

        <!-- Capabilities -->
        <div>
          <h4 class="text-sm font-semibold uppercase tracking-wider text-light-text dark:text-dark-text mb-4">
            Capabilities
          </h4>
          <ul class="space-y-2">
            <li>
              <a href="/features" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Features
              </a>
            </li>
            <li>
              <a href="/formats" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Formats
              </a>
            </li>
            <li>
              <a href="/extraction" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Extraction
              </a>
            </li>
            <li>
              <a href="/benchmarks" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Benchmarks
              </a>
            </li>
          </ul>
        </div>

        <!-- Runtimes -->
        <div>
          <h4 class="text-sm font-semibold uppercase tracking-wider text-light-text dark:text-dark-text mb-4">
            Runtimes
          </h4>
          <ul class="space-y-2">
            <li>
              <a href="/rust" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Rust
              </a>
            </li>
            <li>
              <a href="/ruby" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Ruby
              </a>
            </li>
            <li>
              <a href="/python" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Python
              </a>
            </li>
            <li>
              <a href="/typescript" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                TypeScript
              </a>
            </li>
          </ul>
        </div>

        <!-- Resources -->
        <div>
          <h4 class="text-sm font-semibold uppercase tracking-wider text-light-text dark:text-dark-text mb-4">
            Resources
          </h4>
          <ul class="space-y-2">
            <li>
              <a href="/docs" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Docs
              </a>
            </li>
            <li>
              <a href="/cli" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                CLI
              </a>
            </li>
            <li>
              <a href="/security" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Security
              </a>
            </li>
            <li>
              <a href="/compatibility" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Compatibility
              </a>
            </li>
            <li>
              <a href="/changelog" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Changelog
              </a>
            </li>
            <li>
              <a href="/faq" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                FAQ
              </a>
            </li>
            <li>
              <a href="/demo" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                In-browser demo
              </a>
            </li>
            <li>
              <a href="/blog" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Blog
              </a>
            </li>
            <li>
              <a href="/compare" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Compare
              </a>
            </li>
            <li>
              <a href="/use-cases" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Use cases
              </a>
            </li>
            <li>
              <a href="/migrate" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Migrate
              </a>
            </li>
            <li>
              <a :href="config.github.organization" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                GitHub
              </a>
            </li>
            <li>
              <a :href="config.rubygems.omnizip" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                RubyGems
              </a>
            </li>
            <li>
              <a :href="config.packages.pypi" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                PyPI
              </a>
            </li>
            <li>
              <a :href="config.packages.npm" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                npm
              </a>
            </li>
            <li>
              <a :href="config.crates.index" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                crates.io
              </a>
            </li>
            <li>
              <a :href="config.github.omnizip + '/issues'" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Issue Tracker
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Bottom -->
      <div class="pt-8 border-t border-light-border dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="text-sm text-light-muted dark:text-dark-muted text-center sm:text-left">
          <p>
            An open source project of
            <a :href="config.ribose" target="_blank" rel="noopener" class="hover:text-brand-primary transition-colors underline underline-offset-2">Ribose</a>.
            &copy; {{ currentYear }} Ribose Inc. All rights reserved.
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-4">
          <a href="/privacy" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
            Privacy
          </a>
          <span class="text-light-border dark:text-dark-border">|</span>
          <a href="/terms" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
            Terms
          </a>
          <span class="text-light-border dark:text-dark-border">|</span>
          <a :href="config.ribose" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
            Ribose
          </a>
          <span class="text-light-border dark:text-dark-border">|</span>
          <a :href="config.github.omnizip + '/blob/main/LICENSE'" target="_blank" rel="noopener" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
            MIT License
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'
import Logo from '../atoms/Logo.vue'
import config from '../../config'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
@reference "../../assets/styles/main.css";
.footer {
  @apply bg-light-surface dark:bg-dark-surface;
}
</style>
