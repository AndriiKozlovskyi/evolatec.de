import { START_LOCATION } from 'vue-router'
import type { RouterConfig } from '@nuxt/schema'

export default {
  scrollBehavior(to, from, savedPosition) {
    if (from === START_LOCATION) return false
    if (savedPosition) return { ...savedPosition, behavior: 'instant' }
    if (to.hash) return { el: to.hash, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }
    // Vue Router saves the outgoing position before calling scrollBehavior.
    return to.path === from.path ? false : { top: 0, left: 0, behavior: 'instant' }
  },
} satisfies RouterConfig
