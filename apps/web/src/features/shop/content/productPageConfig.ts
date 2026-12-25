import { z } from 'zod'
import type { ShopProduct } from '@features/shop/model/types'
import { coachingNumeriqueConfig } from './pages/coaching-numerique.page'
import { coachingNotionConfig } from './pages/coaching-notion.page'
import { formationAutomationDouceConfig } from './pages/formation-automatisation-douce.page'
import { formationClarteNumeriqueConfig } from './pages/formation-clarte-numerique.page'
import { formationCommunicationIaConfig } from './pages/formation-communication-ia.page'
import { formationNotionConfig } from './pages/formation-notion.page'
import { integrationNotionConfig } from './pages/integration-notion.page'
import { ticketVioletConfig } from './pages/ticket-violet.page'

const ctaSchema = z.object({
  label: z.string().min(1),
  action: z.enum(['booking', 'anchor', 'url', 'checkout', 'redeemCoins']),
  target: z.string().optional(),
  href: z.string().optional(),
  helper: z.string().optional(),
})

const mediaSchema = z.object({
  assetKey: z.string().min(1),
  alt: z.string().min(1),
  src: z.string().min(1).optional(),
  placeholder: z.boolean().default(true),
})

const heroSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('hero'),
  enabled: z.boolean().default(true),
  content: z.object({
    eyebrow: z.string().optional(),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    /** Première étape plus douce, proposée avant l'achat. */
    discover: z.object({ title: z.string().min(1), text: z.string().min(1), cta: ctaSchema }).optional(),
    microCopy: z.string().optional(),
    ctaPrimary: ctaSchema.optional(),
    ctaSecondary: ctaSchema.optional(),
  }),
  media: mediaSchema.optional(),
})

const bulletListSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('bulletList'),
  enabled: z.boolean().default(true),
  content: z.object({
    title: z.string().min(1),
    items: z.array(z.string().min(1)).min(1),
    display: z.enum(['list', 'checklist', 'pricing']).default('list'),
    priceLabel: z.string().min(1).optional(),
    priceSubtext: z.string().min(1).optional(),
    priceEyebrow: z.string().min(1).optional(),
    note: z.string().min(1).optional(),
    ctaInline: ctaSchema.optional(),
  }),
})

const beforeAfterSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('beforeAfter'),
  enabled: z.boolean().default(true),
  content: z.object({
    title: z.string().min(1),
    beforeLabel: z.string().min(1).optional(),
    afterLabel: z.string().min(1).optional(),
    items: z.array(z.object({ before: z.string().min(1), after: z.string().min(1) })).min(1),
  }),
})

const modulesSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('modules'),
  enabled: z.boolean().default(true),
  content: z.object({
    title: z.string().min(1),
    items: z.array(z.object({ title: z.string().min(1), description: z.string().min(1) })).min(1),
    display: z.enum(['grid', 'stepper']).default('grid'),
    ctaInline: ctaSchema.optional(),
  }),
})

const duoInstructorsSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('duoInstructors'),
  enabled: z.boolean().default(true),
  content: z.object({
    title: z.string().min(1),
    intro: z.string().min(1).optional(),
    members: z.array(z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      affiliation: z.string().min(1).optional(),
      affiliationLink: z.object({ label: z.string().min(1), href: z.url() }).optional(),
      photo: z.string().min(1).optional(),
      photoWebp: z.string().min(1).optional(),
      photoAlt: z.string().min(1).optional(),
      description: z.string().min(1),
      focus: z.array(z.string().min(1)).min(1).max(4),
      link: z.object({ label: z.string().min(1), href: z.url() }).optional(),
      socialLinks: z.array(z.object({ label: z.string().min(1), href: z.url(), icon: z.enum(['linkedin']).default('linkedin') })).max(3).optional(),
    })).min(2).max(2),
  }),
})

const faqSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('faq'),
  enabled: z.boolean().default(true),
  content: z.object({
    title: z.string().min(1),
    items: z.array(z.object({ id: z.string().min(1), question: z.string().min(1), answer: z.string().min(1) })).min(1),
  }),
})

const ctaBlockSectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['booking', 'finalCta']),
  enabled: z.boolean().default(true),
  content: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    ctaPrimary: ctaSchema,
  }),
})

const calendarCtbSectionSchema = z
  .object({
    id: z.string().min(1),
    type: z.literal('calendarCtb'),
    enabled: z.boolean().default(true),
    content: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      bullets: z.array(z.string().min(1)).max(6).optional(),
      calEmbedUrl: z.string().min(1).optional(),
      calLink: z.string().min(1).optional(),
      calNamespace: z.string().min(1).default('rdv-decouverte'),
      embedTitle: z.string().min(1).default('Prendre rendez-vous'),
      embedMinHeight: z.number().int().min(420).max(1200).default(720),
      ctaFallback: ctaSchema.optional(),
      note: z.string().optional(),
    }),
  })
  .superRefine((section, ctx) => {
    const hasEmbed = !!section.content.calEmbedUrl?.trim()
    const hasCalLink = !!section.content.calLink?.trim()

    if (hasEmbed) {
      try {
        // eslint-disable-next-line no-new
        new URL(section.content.calEmbedUrl!)
      } catch {
        ctx.addIssue({
          code: 'custom',
          message: 'calendarCtb.content.calEmbedUrl must be a valid absolute URL',
          path: ['content', 'calEmbedUrl'],
        })
      }
    }

    if (!hasEmbed && !hasCalLink && !section.content.ctaFallback) {
      ctx.addIssue({
        code: 'custom',
        message: 'calendarCtb requires content.calLink or content.calEmbedUrl or content.ctaFallback',
        path: ['content', 'calLink'],
      })
    }
  })

const testimonialItemSchema = z.object({
  quote: z.string().min(1),
  author: z.string().min(1),
  role: z.string().optional(),
  rating: z.number().int().min(1).max(5).default(5),
  photo: z.string().optional(),
  sourceLabel: z.string().optional(),
  sourceUrl: z.url().optional(),
  offerTypes: z.array(z.enum(['formation', 'coaching', 'ateliers'])).min(1),
  offerSlugs: z.array(z.string().min(1)).optional(),
})

const testimonialsSourceSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('autoByProduct'),
    limit: z.number().int().min(1).max(24).optional(),
    fallbackToOfferType: z.boolean().default(true),
  }),
  z.object({
    mode: z.literal('manual'),
  }),
])

const testimonialsSectionSchema = z
  .object({
    id: z.string().min(1),
    type: z.literal('testimonials'),
    enabled: z.boolean().default(true),
    content: z.object({
      title: z.string().min(1),
      source: testimonialsSourceSchema,
      items: z.array(testimonialItemSchema).optional(),
    }),
  })
  .superRefine((section, ctx) => {
    if (section.content.source.mode === 'manual') {
      if (!section.content.items || section.content.items.length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'testimonials.content.items is required when source.mode = "manual"',
          path: ['content', 'items'],
        })
      }
    }
  })

export const productPageConfigSchema = z
  .object({
    pageId: z.string().min(1),
    offerType: z.enum(['formation', 'coaching', 'integration', 'ticket']),
    // Rendu de la page, indépendant de l'offre. Par défaut : éditorial pour les formations, standard sinon.
    layout: z.enum(['editorial', 'standard']).optional(),
    sections: z
      .array(
        z.discriminatedUnion('type', [
          heroSectionSchema,
          bulletListSectionSchema,
          beforeAfterSectionSchema,
          modulesSectionSchema,
          duoInstructorsSectionSchema,
          faqSectionSchema,
          ctaBlockSectionSchema,
          testimonialsSectionSchema,
          calendarCtbSectionSchema,
        ])
      )
      .min(1),
  })
  .superRefine((config, ctx) => {
    const bookingCtaExists = config.sections.some(section => {
      if (section.enabled === false) return false

      const candidateCtas: Array<any> = []
      if ('ctaPrimary' in section.content && section.content.ctaPrimary) candidateCtas.push(section.content.ctaPrimary)
      if ('ctaSecondary' in section.content && section.content.ctaSecondary) candidateCtas.push(section.content.ctaSecondary)
      if ('ctaInline' in section.content && section.content.ctaInline) candidateCtas.push(section.content.ctaInline)
      if ('ctaFallback' in section.content && section.content.ctaFallback) candidateCtas.push(section.content.ctaFallback)

      return candidateCtas.some(cta => cta?.action === 'booking')
    })

    if (!bookingCtaExists) return

    const hasBookingSection = config.sections.some(section => section.enabled !== false && section.type === 'booking')

    const hasCalendarPath = config.sections.some(section => {
      if (section.enabled === false || section.type !== 'calendarCtb') return false
      const hasCalLink = !!section.content.calLink?.trim()
      const hasUrlFallback = section.content.ctaFallback?.action === 'url' && !!section.content.ctaFallback.href?.trim()
      return hasCalLink || hasUrlFallback
    })

    if (!hasCalendarPath) {
      ctx.addIssue({
        code: 'custom',
        message:
          'booking CTA requires a valid calendarCtb path (calLink or ctaFallback URL)',
        path: ['sections'],
      })
    }

    if (hasBookingSection) {
      ctx.addIssue({
        code: 'custom',
        message:
          'booking sections are deprecated for declarative booking flow; use calendarCtb as the single booking standard',
        path: ['sections'],
      })
    }
  })

export type ProductPageConfig = z.input<typeof productPageConfigSchema>
export type ParsedProductPageConfig = z.output<typeof productPageConfigSchema>
export type ProductPageSection = ParsedProductPageConfig['sections'][number]
export type ProductPageCta = z.output<typeof ctaSchema>

// Registry keyed by product slug — add a new entry for each product that has its own page config.
// Products without an entry fall back to the default product detail view.
const pageConfigRegistry: Record<string, ParsedProductPageConfig> = {
  'formation-automatisation-douce': productPageConfigSchema.parse(formationAutomationDouceConfig),
  'formation-clarte-numerique': productPageConfigSchema.parse(formationClarteNumeriqueConfig),
  'formation-communication-ia': productPageConfigSchema.parse(formationCommunicationIaConfig),
  'formation-notion': productPageConfigSchema.parse(formationNotionConfig),
  'integration-notion': productPageConfigSchema.parse(integrationNotionConfig),
  'coaching-notion': productPageConfigSchema.parse(coachingNotionConfig),
  'coaching-numerique': productPageConfigSchema.parse(coachingNumeriqueConfig),
  'ticket-violet': productPageConfigSchema.parse(ticketVioletConfig),
}

export const hasDeclarativeConfigForProduct = (product: ShopProduct): boolean => {
  return product.slug in pageConfigRegistry
}

export const getProductPageConfig = (product: ShopProduct): ParsedProductPageConfig | null => {
  return pageConfigRegistry[product.slug] ?? null
}
