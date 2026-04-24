import { useState } from 'react'
import { motion } from 'motion/react'
import { buildFaqPageSchema } from '@site/seo/structuredData'
import type { FaqItem } from '@features/faq/types'

export type FaqAccordionIslandProps = {
  title?: string
  intro?: string
  items: FaqItem[]
  withJsonLd?: boolean
}

const variants = [
  {
    border: 'border-[#FBCFE8]',
    iconBase: 'bg-[#FDF2F8] text-[#FB7185]',
    iconOpen: 'bg-[#FB7185] text-white',
  },
  {
    border: 'border-[#DCFCE7]',
    iconBase: 'bg-[#F0FDF4] text-[#4ADE80]',
    iconOpen: 'bg-[#4ADE80] text-white',
  },
  {
    border: 'border-[#E0E7FF]',
    iconBase: 'bg-[#EEF2FF] text-[#6366F1]',
    iconOpen: 'bg-[#6366F1] text-white',
  },
]

export function FaqAccordionIsland({
  title,
  intro,
  items,
  withJsonLd = true,
}: FaqAccordionIslandProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null)
  const toggle = (id: string) => setOpenId(prev => (prev === id ? null : id))
  const schema = withJsonLd ? buildFaqPageSchema(items) : null

  return (
    <section className="w-full space-y-6">
      {schema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ) : null}

      {title ? (
        <header className="space-y-2">
          <h2 className="text-3xl font-bold text-[var(--ds-primary)] md:text-4xl">{title}</h2>
          {intro ? (
            <p className="max-w-3xl text-sm leading-relaxed text-[var(--ds-text-muted)] md:text-base">{intro}</p>
          ) : null}
        </header>
      ) : null}

      <div className="space-y-4">
        {items.map((item, index) => {
          const isOpen = openId === item.id
          const variant = variants[index % variants.length]

          return (
            <article
              key={item.id}
              className={`overflow-hidden rounded-3xl border-b-4 border-r-4 transition-all duration-300 will-change-transform hover:-translate-y-1 ${variant.border}`}
              style={{
                backgroundColor: 'color-mix(in srgb, var(--ds-bg-muted) 22%, white)',
                boxShadow: '0 10px 24px -18px color-mix(in srgb, var(--ds-primary) 35%, black)',
              }}
            >
              <h3 className="m-0">
                <button
                  id={`faq-question-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  onClick={() => toggle(item.id)}
                  className="flex w-full items-center justify-between p-6 text-left"
                >
                  <span className="text-lg font-bold text-[var(--ds-text-primary)] md:text-xl">{item.question}</span>

                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${isOpen ? variant.iconOpen : variant.iconBase}`}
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
                <div className="px-6 pb-6 leading-relaxed text-[var(--ds-text-muted)]">{item.answer}</div>
              </motion.div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default FaqAccordionIsland
