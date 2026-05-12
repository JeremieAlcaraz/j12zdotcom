import { motion } from "motion/react";
import { aboutHero } from "./aboutPageData";

export function AboutHero() {
  const [primaryCta, secondaryCta] = aboutHero.ctas;

  return (
    <section className="relative px-6 pt-16 pb-20 md:pt-24 md:pb-32 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16 lg:gap-24">
      <div className="flex-[1.2] space-y-10 z-10">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3">
            <span className="inline-block px-4 py-1.5 rounded-full bg-peach text-ink/80 text-xs tracking-[0.1em] font-semibold uppercase">
              {aboutHero.eyebrow}
            </span>
            <div className="h-[1px] w-12 bg-ink/10" />
            <span className="text-ink/40 text-xs italic font-serif">{aboutHero.role}</span>
          </div>
          
          <h1 className="font-serif text-6xl md:text-8xl leading-[0.95] text-ink tracking-tight">
            {aboutHero.title.beforeLearning} <span className="italic text-coral">{aboutHero.title.learning}</span> {aboutHero.title.beforeSoftness} <span className="text-honey">{aboutHero.title.softness}</span>.
          </h1>
          
          <p className="text-lg md:text-2xl font-light text-ink/60 max-w-2xl leading-relaxed">
            {aboutHero.intro.beforeEmphasis} <span className="text-ink/80 font-normal">{aboutHero.intro.emphasis}</span>. {aboutHero.intro.afterEmphasis}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
          className="flex flex-wrap items-center gap-5 pt-4"
        >
          <a href={primaryCta.href} className="group relative px-8 py-4 rounded-full bg-ink text-cream transition-all duration-500 overflow-hidden">
            <span className="relative z-10 font-medium">{primaryCta.label}</span>
            <div className="absolute inset-0 bg-coral translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
          </a>
          <a href={secondaryCta.href} className="px-8 py-4 rounded-full bg-sage/40 text-ink hover:bg-sage/70 transition-all duration-300 font-medium border border-transparent hover:border-ink/5">
            {secondaryCta.label}
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, x: 30, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 w-full max-w-lg relative"
      >
        <motion.div 
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="aspect-[4/5] rounded-[2.5rem] bg-white p-4 shadow-xl shadow-ink/5 border border-ink/5 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-neutral-100/50" />
          <div className="absolute inset-0 bg-gradient-to-br from-peach/20 via-transparent to-lavender/10" />
          
          <div className="w-full h-full rounded-[2rem] border border-ink/5 flex items-center justify-center relative bg-white/40 backdrop-blur-sm shadow-inner group overflow-hidden">
            <div className="text-center space-y-4 relative z-10 p-10">
              <div className="w-20 h-20 rounded-full bg-peach/40 mx-auto flex items-center justify-center text-coral shadow-inner">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <p className="text-xs font-bold text-ink/30 uppercase tracking-[0.2em]">{aboutHero.portrait.label}</p>
              <p className="text-lg text-ink/70 font-serif italic max-w-xs leading-snug tracking-tight">
                "{aboutHero.portrait.description}"
              </p>
            </div>

            {/* Decorative corners */}
            <div className="absolute top-8 left-8 w-6 h-6 border-t-2 border-l-2 border-ink/5 rounded-tl-lg" />
            <div className="absolute bottom-8 right-8 w-6 h-6 border-b-2 border-r-2 border-ink/5 rounded-br-lg" />
          </div>
        </motion.div>

        {/* Small floating detail component */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute -bottom-6 -left-12 hidden lg:block p-6 rounded-2xl bg-white shadow-lg border border-ink/5 z-20 max-w-[180px]"
        >
          <div className="flex gap-1 mb-2">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-honey" />
            ))}
          </div>
          <p className="text-xs font-medium text-ink/60 uppercase tracking-tight mb-1">{aboutHero.impact.label}</p>
          <p className="text-xs text-ink/40 leading-tight">{aboutHero.impact.description}</p>
        </motion.div>
      </motion.div>
    </section>
  );
}
