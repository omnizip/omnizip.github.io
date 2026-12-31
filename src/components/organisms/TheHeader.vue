<template>
  <header class="header" :class="{ 'header-scrolled': isScrolled }">
    <nav class="container-wide flex items-center justify-between h-16 sm:h-20">
      <!-- Logo -->
      <a href="/" class="flex items-center gap-2 group" aria-label="Omnizip home">
        <div class="w-24 sm:w-32">
          <Logo class="w-full h-auto" />
        </div>
      </a>

      <!-- Desktop Navigation -->
      <div class="hidden lg:flex items-center gap-1">
        <NavDropdown label="Capabilities" :items="capabilityItems" :active="capabilityActive" />
        <a href="/use-cases" class="nav-link" :class="{ active: isActiveRoute('/use-cases') }" :aria-current="isActiveRoute('/use-cases') ? 'page' : undefined">
          Use cases
        </a>
        <NavDropdown label="Runtimes" :items="runtimeItems" :active="runtimeActive" />
        <NavDropdown label="Resources" :items="resourceItems" :active="resourceActive" />

        <a href="/blog" class="nav-link" :class="{ active: isActiveRoute('/blog') }" :aria-current="isActiveRoute('/blog') ? 'page' : undefined">
          Blog
        </a>

        <span class="nav-divider" aria-hidden="true" />

        <a
          :href="config.github.organization"
          target="_blank"
          rel="noopener"
          class="nav-link"
        >
          <span class="flex items-center gap-1.5">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd" />
            </svg>
            GitHub
          </span>
        </a>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-2">
        <ThemeToggle />

        <!-- Mobile menu button -->
        <button
          class="lg:hidden p-2 rounded-lg text-light-muted dark:text-dark-muted hover:bg-light-surface dark:hover:bg-dark-surface"
          :aria-expanded="isMobileMenuOpen ? 'true' : 'false'"
          aria-label="Toggle menu"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <svg v-if="!isMobileMenuOpen" class="w-6 h-6" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="w-6 h-6" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </nav>

    <!-- Mobile Navigation -->
    <transition name="slide">
      <div v-if="isMobileMenuOpen" class="lg:hidden border-t border-light-border dark:border-dark-border bg-light-bg dark:bg-dark-bg">
        <div class="container-wide py-4 flex flex-col gap-1">
          <div class="mobile-group-label">Capabilities</div>
          <template v-for="item in capabilityItems" :key="'m-cap-' + item.label">
            <div v-if="item.divider" class="nav-divider !h-px !w-auto my-1" />
            <a v-else :href="item.href" :target="item.external ? '_blank' : undefined" :rel="item.external ? 'noopener' : undefined" class="nav-link" :class="{ active: isActiveRoute(item.href) }" :aria-current="isActiveRoute(item.href) ? 'page' : undefined" @click="closeMobileMenu">
              {{ item.label }}<span v-if="item.external" class="text-[10px] opacity-60 ml-1">↗</span>
            </a>
          </template>

          <a href="/use-cases" class="nav-link" :class="{ active: isActiveRoute('/use-cases') }" :aria-current="isActiveRoute('/use-cases') ? 'page' : undefined" @click="closeMobileMenu">
            Use cases
          </a>

          <div class="mobile-group-label">Runtimes</div>
          <template v-for="item in runtimeItems" :key="'m-runtime-' + item.label">
            <div v-if="item.divider" class="nav-divider !h-px !w-auto my-1" />
            <a v-else :href="item.href" :target="item.external ? '_blank' : undefined" :rel="item.external ? 'noopener' : undefined" class="nav-link" :class="{ active: isActiveRoute(item.href) }" :aria-current="isActiveRoute(item.href) ? 'page' : undefined" @click="closeMobileMenu">
              {{ item.label }}<span v-if="item.external" class="text-[10px] opacity-60 ml-1">↗</span>
            </a>
          </template>

          <div class="mobile-group-label">Resources</div>
          <template v-for="item in resourceItems" :key="'m-res-' + item.label">
            <div v-if="item.divider" class="nav-divider !h-px !w-auto my-1" />
            <a v-else :href="item.href" :target="item.external ? '_blank' : undefined" :rel="item.external ? 'noopener' : undefined" class="nav-link" :class="{ active: isActiveRoute(item.href) }" :aria-current="isActiveRoute(item.href) ? 'page' : undefined" @click="closeMobileMenu">
              {{ item.label }}<span v-if="item.external" class="text-[10px] opacity-60 ml-1">↗</span>
            </a>
          </template>

          <a href="/blog" class="nav-link" :class="{ active: isActiveRoute('/blog') }" :aria-current="isActiveRoute('/blog') ? 'page' : undefined" @click="closeMobileMenu">
            Blog
          </a>

          <a
            :href="config.github.organization"
            target="_blank"
            rel="noopener"
            class="nav-link"
          >
            GitHub
          </a>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import ThemeToggle from '../atoms/ThemeToggle.vue'
import Logo from '../atoms/Logo.vue'
import NavDropdown from '../molecules/NavDropdown.vue'
import config from '../../config'
import { useTheme } from '../../composables/useTheme'

const props = defineProps({
  // The current route path, passed by BaseLayout on every page (there is no
  // client router anymore, so active states come from this prop).
  currentPath: { type: String, default: '/' },
})

const { initTheme } = useTheme()
const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)

const capabilityItems = [
  { label: 'Features', href: '/features', hint: 'Why Omnizip and explicit boundaries' },
  { label: 'Formats', href: '/formats', hint: 'Codecs, containers and legacy formats' },
  { label: 'Extraction', href: '/extraction', hint: 'Recursive archive extraction' },
  { label: 'Benchmarks', href: '/benchmarks', hint: 'Measured ratios and current scope' },
  { label: 'Compare', href: '/compare', hint: 'Capabilities vs libarchive, 7-Zip, libmspack' },
]

const runtimeItems = [
  { label: 'Rust', href: '/rust', hint: 'Core crate, ozip CLI and FFI' },
  { label: 'Ruby', href: '/ruby', hint: 'Platform gems with pure-Ruby fallback' },
  { label: 'Python', href: '/python', hint: 'abi3 wheels, no compiler' },
  { label: 'TypeScript', href: '/typescript', hint: 'WebAssembly for browser and Node' },
  { divider: true },
  { label: 'Crate on crates.io', href: config.crates.omnizip, external: true },
  { label: 'API docs on docs.rs', href: config.docsrs.omnizip, external: true },
]

const resourceItems = [
  { label: 'Docs', href: '/docs', hint: 'Documentation map' },
  { label: 'CLI', href: '/cli', hint: 'ozip command-line tool' },
  { label: 'Security', href: '/security', hint: 'Memory safety, extraction defaults and disclosure' },
  { label: 'Determinism', href: '/determinism', hint: 'Cross-runtime vector hashes' },
  { label: 'Compatibility', href: '/compatibility', hint: 'Runtime and format support matrix' },
  { label: 'Changelog', href: '/changelog', hint: 'Human release highlights' },
  { label: 'FAQ', href: '/faq', hint: 'Common adoption questions' },
  { label: 'In-browser demo', href: '/demo', hint: 'Run WASM locally without upload' },
  { divider: true },
  { label: 'Migrate', href: '/migrate', hint: 'From Cabriolet, Excavate or rubyzip' },
]

const isActiveRoute = (path) => {
  if (path === '/blog') {
    return props.currentPath === '/blog' || props.currentPath.startsWith('/blog/')
  }
  if (path === '/docs') {
    return props.currentPath === '/docs'
  }
  return props.currentPath === path
}

const capabilityActive = computed(() =>
  ['/features', '/formats', '/extraction', '/benchmarks', '/compare'].some((p) => props.currentPath.startsWith(p))
)
const runtimeActive = computed(() =>
  ['/rust', '/ruby', '/python', '/typescript'].includes(props.currentPath)
)
const resourceActive = computed(() =>
  ['/docs', '/cli', '/security', '/determinism', '/compatibility', '/changelog', '/faq', '/demo', '/migrate'].includes(props.currentPath)
)

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const onKeydown = (e) => {
  if (e.key === 'Escape' && isMobileMenuOpen.value) {
    isMobileMenuOpen.value = false
  }
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 20
}

onMounted(() => {
  // Same role App.vue's onMounted had: sync the shared theme state with the
  // class the inline <head> script already applied (no FOUC either way).
  initTheme()
  window.addEventListener('scroll', handleScroll)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
@reference "../../assets/styles/main.css";

.header {
  @apply sticky top-0 z-50;
  @apply bg-light-bg/80 dark:bg-dark-bg/80;
  @apply backdrop-blur-lg;
  @apply border-b border-transparent;
  @apply transition-all duration-300;
}

.header-scrolled {
  @apply border-light-border dark:border-dark-border;
  @apply shadow-xs;
}

.nav-link {
  @apply px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200;
  @apply text-light-muted dark:text-dark-muted;
  @apply hover:text-light-text dark:hover:text-dark-text;
  @apply hover:bg-light-surface dark:hover:bg-dark-surface;
  @apply focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-primary/50;
}

.nav-link.active {
  @apply text-brand-primary bg-brand-primary/10;
}

.nav-divider {
  @apply h-5 w-px mx-2;
  @apply bg-light-border dark:bg-dark-border;
}

.mobile-group-label {
  @apply px-3 pt-4 pb-1 text-xs font-mono uppercase tracking-widest;
  @apply text-light-muted dark:text-dark-muted;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
