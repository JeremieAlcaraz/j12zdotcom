import { siteConfig } from '@site/config/siteConfig'

/** Build a Schema.org WebSite JSON-LD object */
export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.site.title,
    url: siteConfig.site.baseUrl,
    description: siteConfig.metadata.description,
  }
}
