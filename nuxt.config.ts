import { join } from 'node:path'
import { writeSitemaps } from './scripts/write-sitemaps'

export default defineNuxtConfig({
  extends: ['./packages/ui'],

  compatibilityDate: '2025-07-15',

  devtools: {
    enabled: true,
  },

  modules: [
    '@nuxtjs/tailwindcss',

    [
      '@storyblok/nuxt',
      {
        accessToken: 'E7rdEGgQsrlZER730dumgQtt',
        apiOptions: {
          region: 'eu',
        },
        useApiClient: true,
        enableSudoMode: false,
        bridge: import.meta.dev,
      },
    ],

    '@nuxt/image',

    '@nuxtjs/google-fonts',
  ],

  googleFonts: {
    families: {
      Inter: [400, 500, 600, 700, 800],
    },

    display: 'swap',

    preload: true,

    prefetch: true,

    preconnect: false,

    download: true,

    inject: false,
  },

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: './packages/ui/tailwind.config',
  },

  image: {
    format: ['avif', 'webp'],
    quality: 80,
    densities: [1, 2],

    screens: {
      xs: 360,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
  },

  nitro: {
    prerender: {
      autoSubfolderIndex: false,
      failOnError: false,
    },
  },

  hooks: {
    'nitro:init'(nitro) {
      nitro.hooks.hook('prerender:done', ({ prerenderedRoutes }) =>
        writeSitemaps(nitro.options.output.publicDir, join(nitro.options.rootDir, 'public'), prerenderedRoutes),
      )
    },
  },

  components: {
    dirs: [
      {
        path: '~/components',
        pathPrefix: false,
      },
    ],
  },

  app: {
    head: {
      link: [
        {
          rel: 'preload',
          href: '/fonts/Inter-normal-400-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },

        {
          rel: 'preload',
          href: '/fonts/Inter-normal-500-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },

        {
          rel: 'preload',
          href: '/fonts/Inter-normal-600-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },

        {
          rel: 'preload',
          href: '/fonts/Inter-normal-700-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },

        {
          rel: 'preload',
          href: '/fonts/Inter-normal-800-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },

        {
          rel: 'preload',
          href: '/fonts/material-symbols-outlined.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },

        {
          rel: 'icon',
          sizes: 'any',
          href: '/favicon.ico',
        },

        {
          rel: 'apple-touch-icon',
          href: '/logo.webp?v=1',
        },
      ],

      meta: [
        {
          name: 'theme-color',
          content: '#002c50',
        },
        {
          name: 'google-site-verification',
          content: 'IE-OeCkQ-EL2CgW7KaETUPPGQuI6xWJ704hNoA-Jd0o',
        },
      ],
    },
  },
});
