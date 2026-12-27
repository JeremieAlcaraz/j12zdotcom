// astro.config.ts
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import svelte from '@astrojs/svelte'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import tsconfigPaths from 'vite-tsconfig-paths'
import AutoImport from 'astro-auto-import'
import remarkCollapse from 'remark-collapse'
import remarkToc from 'remark-toc'
import remarkDirective from 'remark-directive'
import remarkHighlight from './src/features/blog/rss/remarkHighlight.ts'
import node from '@astrojs/node'
import { j12zContentCollectionBase } from './src/content/j12z-content-mirror.ts'
import { listOfferSitemapUrls } from './src/features/shop/lib/offerSitemapUrls.ts'

const configRoot = fileURLToPath(new URL('.', import.meta.url))
const siteUrl = 'https://jeremiealcaraz.com'
const contentRenderCacheRoot = process.env.J12Z_CONTENT_RENDER_CACHE_ROOT
const isStaticContentRender = process.env.J12Z_CONTENT_STATIC_RENDER === '1'

export default defineConfig({
  // Configuration Astro - Site statique
  site: siteUrl,
  ...(contentRenderCacheRoot ? { cacheDir: `${contentRenderCacheRoot}/astro` } : {}),

  // Redirections pour les URLs communes de flux RSS/Atom + aliases canoniques
  redirects: {
    '/atom': '/atom/index.xml',
    '/rss': '/atom/index.xml',
    '/rss.xml': '/atom/index.xml',
    '/feed': '/atom/index.xml',
    '/feed.xml': '/atom/index.xml',
    '/atom.xml': '/atom/index.xml',

    // URL aliases -> canonical routes
    '/event': '/events',
    '/articles': '/blog',
    '/products': '/shop',

    // Event slug corrected from the provisional August edition name.
    '/events/clarifier-base-notion-vrac-aout-2026': '/events/clarifier-base-notion-vrac-septembre-2026',
  },

  integrations: [
    react(),
    svelte(),
    sitemap({
      customPages: listOfferSitemapUrls(resolve(configRoot, j12zContentCollectionBase('offers')), siteUrl),
      filter: (page) => {
        return !(
          page.includes('/search/')
          || page.includes('/theme/')
          || page.includes('/categories/')
          || page.includes('/wip/')
          || page.includes('/test-')
          || page.includes('/auth/')
          || page.includes('/dev/')
          || page.includes('/shop/success')
          || page.includes('/shop/cancel')
          || page.includes('/shop/catalogue')
        )
      },
    }),
    AutoImport({
      // export default requis (ou map explicite, cf. ci-dessous)
      imports: [
        {
          '@shared/shortcodes/Accordion.shortcode.astro': [['default', 'Accordion']],
          '@shared/shortcodes/Button.shortcode.astro': [['default', 'Button']],
          '@shared/shortcodes/Notice.shortcode.astro': [['default', 'Notice']],
          '@shared/shortcodes/Video.shortcode.astro': [['default', 'Video']],
          '@shared/shortcodes/Youtube.shortcode.astro': [['default', 'Youtube']],
        },
      ],
    }),
    mdx(),
  ],

  // 2) Vite
  vite: {
    ...(contentRenderCacheRoot ? { cacheDir: `${contentRenderCacheRoot}/vite` } : {}),
    resolve: {
      ...(isStaticContentRender ? {
        alias: {
          '@': join(configRoot, 'src'),
          '@assets': join(configRoot, 'src/assets'),
          '@site': join(configRoot, 'src/site'),
          '@features': join(configRoot, 'src/features'),
          '@shared': join(configRoot, 'src/shared'),
          '@styles': join(configRoot, 'src/styles'),
          '@jeremie/ui': join(configRoot, '../../packages/ui/src'),
          '@jeremie/db': join(configRoot, '../../packages/db/src'),
          '@jeremie/domain': join(configRoot, '../../packages/domain/src'),
          '@jeremie/shared': join(configRoot, '../../packages/shared/src'),
          '@jeremie/sdk': join(configRoot, '../../packages/sdk/src'),
          '@jeremie/core': join(configRoot, '../core/src'),
        },
      } : {}),
      // Prevent invalid hook calls caused by multiple React instances in monorepo dev.
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    },
    server: {
      allowedHosts: ['jeremiealcaraz.com', 'www.jeremiealcaraz.com', 'jeremie.test', 'dev.jeremiealcaraz.com', 'host.tailnet.example'],
      // Cloudflare transforme le no-cache de Vite en 4 h de cache navigateur : les anciens styles écrasent les nouveaux
      headers: { 'Cache-Control': 'no-store' },
      // Désactiver le HMR pour les fichiers CSS (évite les reloads intempestifs)
      hmr: {
        overlay: true,
      },
    },
    // Configuration CSS pour éviter les problèmes avec Tailwind v4 et View Transitions
    css: {
      devSourcemap: true,
    },
    build: {
      // Better Auth UI remains a large but isolated auth/gated-flow chunk after #733.
      // Keep the limit close to Vite's default so genuinely larger chunks still surface.
      chunkSizeWarningLimit: 600,
    },
    // Optimisation : ne pas pré-bundler Tailwind en dev
    optimizeDeps: {
      exclude: ['@tailwindcss/vite'],
      include: ['react', 'react-dom'],
    },
    plugins: [
      // Tailwind en premier pour éviter les conflits de traitement CSS
      tailwindcss(),
      tsconfigPaths(),
    ],
  },

  // Sortie statique (SSR ponctuel via prerender = false)
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  server: { host: '127.0.0.1', port: 4321 },

  // Service d'images : Sharp (optimisation au build)
  image: {
    endpoint: {
      route: '/_image',
      entrypoint: 'astro/assets/endpoint/node',
    },
    service: {
      entrypoint: 'astro/assets/services/sharp',
      // config: { ... } // (optionnel) réglages Sharp si besoin
    },
  },
  // Markdown (TOC + sections repliables)
  markdown: {
    remarkPlugins: [
      remarkDirective,
      remarkHighlight,
      remarkToc,
      [remarkCollapse, { test: 'Table of contents' }],
    ],
  },
})
