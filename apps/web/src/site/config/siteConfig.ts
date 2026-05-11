// src/config/siteConfig.ts
export interface Site {
  title: string
  baseUrl: string
  basePath: string
  trailingSlash: boolean
  favicon: string
}

export interface Settings {
  search: boolean
  stickyHeader: boolean
  themeSwitcher: boolean
  defaultTheme: 'light' | 'dark' | 'system'
  pagination: number
  summaryLength: number
  blogFolder: string
}

export interface Params {
  contactFormAction: string
  contactSuccessUrl: string
}

export interface NavigationButton {
  enable: boolean
  label: string
  link: string
}

export interface Disqus {
  enable: boolean
  shortname: string
  settings: Record<string, unknown>
}

export interface Metadata {
  author: string
  image: string
  description: string
}

export interface SiteConfig {
  site: Site
  settings: Settings
  params: Params
  navigationButton: NavigationButton
  disqus: Disqus
  metadata: Metadata
}

export const siteConfig: SiteConfig = {
  site: {
    title: 'Jérémie Alcaraz | Formateur en Productivité Douce',
    baseUrl: 'https://jeremiealcaraz.com',
    basePath: '/',
    trailingSlash: false,
    favicon: '/favicon-192x192.png',
  },
  settings: {
    search: true,
    stickyHeader: true,
    themeSwitcher: true,
    defaultTheme: 'system',
    pagination: 3,
    summaryLength: 200,
    blogFolder: 'blog',
  },
  params: {
    contactFormAction:
      'https://n8n.jeremiealcaraz.com/webhook/5f0abd46-180d-4a51-9f27-93ef7c7b8224',
    contactSuccessUrl: '/contact/success',
  },
  navigationButton: {
    enable: true,
    label: 'Get Started',
    link: 'https://github.com/zeon-studio/astroplate',
  },
  disqus: {
    enable: true,
    shortname: 'themefisher-template',
    settings: {},
  },
  metadata: {
    author: 'Jeremie Alcaraz',
    image: '/og-image.jpg',
    description:
      'Jérémie Alcaraz, formateur en Productivité Douce : événements, formations et ressources pour entrepreneurs et créateurs, avec des systèmes simples, utiles et durables.',
  },
} as const // « as const » fige les valeurs littérales

export default siteConfig
