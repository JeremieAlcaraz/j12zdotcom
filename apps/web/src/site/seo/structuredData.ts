import { siteConfig } from '@site/config/siteConfig'

export type FaqSchemaItem = {
  question: string
  answer: string
}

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

/** Build a Schema.org FAQPage JSON-LD object */
export function buildFaqPageSchema(items: FaqSchemaItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}
