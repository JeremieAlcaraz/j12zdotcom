import { motion } from 'motion/react'
import { aboutContactCta } from './aboutPageData'

export function AboutContactCta() {
  return (
    <section className="px-6 pb-32 pt-10" id="contact-about">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative mx-auto max-w-4xl overflow-hidden rounded-[3rem] border border-ink/5 bg-white/60 px-8 py-14 text-center shadow-2xl shadow-ink/5 md:px-16 md:py-20"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-peach/20 via-transparent to-sage/20" aria-hidden="true" />
        <div className="absolute -left-20 -top-20 h-48 w-48 rounded-full bg-lavender/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-24 -right-20 h-56 w-56 rounded-full bg-honey/20 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-2xl space-y-8">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-coral">{aboutContactCta.eyebrow}</span>
            <h2 className="font-serif text-5xl leading-tight tracking-tight text-ink md:text-7xl">
              {aboutContactCta.title}
            </h2>
            <p className="mx-auto max-w-xl text-xl font-light leading-relaxed text-ink/60 md:text-2xl">
              {aboutContactCta.description}
            </p>
          </div>

          <a
            href={aboutContactCta.cta.href}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center justify-center gap-3 rounded-full bg-ink px-9 py-5 text-lg font-bold text-cream shadow-xl shadow-ink/10 transition-all duration-500 hover:-translate-y-1 hover:bg-coral"
          >
            {aboutContactCta.cta.label}
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">→</span>
          </a>
        </div>
      </motion.div>
    </section>
  )
}
