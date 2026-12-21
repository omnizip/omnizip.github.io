<template>
  <footer class="footer section-padding border-t border-light-border dark:border-dark-border">
    <div class="container-wide">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <!-- Brand -->
        <div class="md:col-span-2">
          <a href="/" class="inline-block mb-4">
            <div class="w-32">
              <Logo class="w-full h-auto" />
            </div>
          </a>
          <p class="text-light-muted dark:text-dark-muted text-sm max-w-md">
            Compression libraries in pure Ruby and pure Rust — Rust-accelerated where it counts, pure Ruby everywhere else.
            Ruby works everywhere - JRuby, TruffleRuby, and all platforms. Rust brings
            production-grade speed with 100% safe code.
          </p>
        </div>

        <!-- Products -->
        <div>
          <h4 class="text-sm font-semibold uppercase tracking-wider text-light-text dark:text-dark-text mb-4">
            Products
          </h4>
          <ul class="space-y-2">
            <li>
              <a href="/ruby/omnizip" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Omnizip
              </a>
            </li>
            <li>
              <a href="/ruby/formats" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Microsoft formats
              </a>
            </li>
            <li>
              <a href="/ruby/extraction" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Nested extraction
              </a>
            </li>
            <li>
              <a href="/rust" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                omnizip-rs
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
              <a href="/blog" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Blog
              </a>
            </li>
            <li>
              <a href="/benchmarks" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Benchmarks
              </a>
            </li>
            <li>
              <a :href="config.docs.omnizip" class="text-sm text-light-muted dark:text-dark-muted hover:text-brand-primary transition-colors">
                Omnizip Docs ↗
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
