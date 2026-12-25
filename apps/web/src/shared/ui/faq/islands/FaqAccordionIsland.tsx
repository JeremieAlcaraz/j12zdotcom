import { useState } from 'react'
import { motion } from 'motion/react'
import { buildFaqPageSchema } from '@site/seo/structuredData'
import type { FaqItem } from '../types'

export type FaqAccordionIslandProps = {
  title?: string
  intro?: string
  items: FaqItem[]
  withJsonLd?: boolean
  variant?: 'default' | 'article'
}

const variants = [
  {
    accent: 'var(--ds-primary)',
    accentContent: 'var(--ds-primary-content)',
    borderMix: 32,
    surfaceMix: 10,
  },
  {
    accent: 'var(--ds-secondary)',
    accentContent: 'var(--ds-secondary-content)',
    borderMix: 34,
    surfaceMix: 12,
  },
  {
    accent: 'color-mix(in srgb, var(--ds-accent) 45%, var(--ds-text) 55%)',
    accentContent: 'var(--ds-bg)',
    borderMix: 70,
    surfaceMix: 7,
  },
]

export function FaqAccordionIsland({
  title,
  intro,
  items,
  withJsonLd = true,
  variant = 'default',
}: FaqAccordionIslandProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)
  const toggle = (id: string) => setOpenId(prev => (prev === id ? null : id))
  const schema = withJsonLd ? buildFaqPageSchema(items) : null

  const isArticleVariant = variant === 'article'

  return (
    <section className={isArticleVariant ? 'w-full space-y-5' : 'w-full space-y-6'}>
      {schema ? (
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ) : null}

      {title ? (
        <header className="space-y-2">
          <h2 className={isArticleVariant ? 'font-serif text-[clamp(1.45rem,2.4vw,1.85rem)] font-bold leading-tight text-[var(--blog-text)]' : 'text-3xl font-bold text-[var(--ds-primary-ink)] md:text-4xl'}>{title}</h2>
          {intro ? (
            <p className={isArticleVariant ? 'max-w-3xl text-sm leading-relaxed text-[var(--blog-text-muted)] md:text-base' : 'max-w-3xl text-sm leading-relaxed text-[var(--ds-text-muted)] md:text-base'}>{intro}</p>
          ) : null}
        </header>
      ) : null}

      <div className={isArticleVariant ? 'space-y-3' : 'space-y-4'}>
        {items.map((item, index) => {
          const isOpen = openId === item.id
          const toneVariant = variants[index % variants.length]
          const borderColor = isArticleVariant
            ? 'var(--blog-card-border)'
            : `color-mix(in srgb, ${toneVariant.accent} ${toneVariant.borderMix}%, var(--ds-border))`
          const iconBaseBackground = isArticleVariant
            ? 'var(--blog-card-bg-subtle)'
            : `color-mix(in srgb, ${toneVariant.accent} ${toneVariant.surfaceMix}%, var(--ds-bg-muted))`
          const articleAccent = index % 2 === 0 ? 'var(--blog-salmon)' : 'var(--blog-sky)'

          return (
            <article
              key={item.id}
              className={isArticleVariant ? 'overflow-hidden rounded-[1.5rem] border transition-all duration-300' : 'overflow-hidden rounded-3xl border-b-4 border-r-4 transition-all duration-300 will-change-transform hover:-translate-y-1'}
              style={{
                backgroundColor: isArticleVariant
                  ? 'var(--blog-card-bg)'
                  : 'color-mix(in srgb, var(--ds-bg-muted) 22%, var(--ds-card-bg, var(--ds-bg)))',
                borderColor,
                boxShadow: isArticleVariant
                  ? '0 16px 48px -42px rgba(45,35,55,0.34)'
                  : '0 10px 24px -18px color-mix(in srgb, var(--ds-primary) 35%, transparent)',
              }}
            >
              <h3 className="m-0">
                <button
                  id={`faq-question-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  onClick={() => toggle(item.id)}
                  className={isArticleVariant ? 'flex w-full items-center justify-between gap-4 p-5 text-left md:p-6' : 'flex w-full items-center justify-between p-6 text-left'}
                >
                  <span className={isArticleVariant ? 'text-base font-bold leading-snug text-[var(--blog-text)] md:text-lg' : 'text-lg font-bold text-[var(--ds-text-primary)] md:text-xl'}>{item.question}</span>

                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className={isArticleVariant ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors' : 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors'}
                    style={{
                      backgroundColor: isOpen ? (isArticleVariant ? 'var(--blog-salmon-bg)' : toneVariant.accent) : iconBaseBackground,
                      color: isArticleVariant ? articleAccent : (isOpen ? toneVariant.accentContent : toneVariant.accent),
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                    </svg>
                  </motion.span>
                </button>
              </h3>

              <motion.div
                id={`faq-answer-${item.id}`}
                role="region"
                aria-labelledby={`faq-question-${item.id}`}
                initial={false}
                animate={{
                  height: isOpen ? 'auto' : 0,
                  opacity: isOpen ? 1 : 0,
                }}
                transition={{
                  height: { type: 'spring', bounce: 0, duration: 0.4 },
                  opacity: { duration: 0.25 },
                }}
                className="overflow-hidden"
              >
                <div className={isArticleVariant ? 'px-5 pb-5 text-sm leading-7 text-[var(--blog-text-muted)] md:px-6 md:pb-6 md:text-base' : 'px-6 pb-6 leading-relaxed text-[var(--ds-text-muted)]'}>{item.answer}</div>
              </motion.div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default FaqAccordionIsland
