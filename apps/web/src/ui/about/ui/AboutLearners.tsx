import { motion } from "motion/react";
import { aboutLearnersSection } from "./aboutPageData";

export function AboutLearners() {
  return (
    <section className="py-32 px-6 max-w-4xl mx-auto text-center space-y-16 relative overflow-hidden group">
      
      <div className="flex flex-col items-center gap-10">
        <div className="flex -space-x-5 md:-space-x-6">
          {aboutLearnersSection.learners.map((learner) => (
            <motion.div
              key={learner.id}
              initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ delay: learner.delay, type: "spring", stiffness: 200, damping: 12 }}
              whileHover={{ 
                y: -15, 
                zIndex: 50, 
                scale: 1.1,
                rotate: 5,
                transition: { duration: 0.2 } 
              }}
              className={`w-16 h-16 md:w-20 md:h-20 rounded-full ${learner.bg} border-[6px] border-cream flex items-center justify-center text-ink/70 font-bold md:text-xl relative z-10 shadow-xl shadow-ink/5 cursor-pointer select-none overflow-hidden`}
              title={learner.name}
            >
              {learner.imageSrc ? (
                <img
                  src={learner.imageSrc}
                  alt={learner.alt}
                  width={128}
                  height={128}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                learner.initials
              )}
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.8 }}
            className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-ink/5 border-[6px] border-cream flex items-center justify-center text-ink/30 text-sm font-bold z-0"
          >
            {aboutLearnersSection.extraCount}
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4, duration: 0.8 }}
        className="max-w-2xl mx-auto space-y-8"
      >
        <h2 className="font-serif text-4xl md:text-6xl text-ink tracking-tight">{aboutLearnersSection.title}</h2>
        
        <div className="relative">
          <p className="text-xl md:text-3xl text-ink/50 font-serif italic leading-snug tracking-tight">
            "{aboutLearnersSection.quote.beforeFirstEmphasis} <span className="text-ink">{aboutLearnersSection.quote.firstEmphasis}</span>, {aboutLearnersSection.quote.middle} <span className="text-coral">{aboutLearnersSection.quote.secondEmphasis}</span>."
          </p>
          
          {/* Subtle quote markers */}
          <div className="absolute -left-8 -top-8 text-6xl text-peach/40 font-serif rotate-12 pointer-events-none">“</div>
          <div className="absolute -right-8 -bottom-8 text-6xl text-peach/40 font-serif -rotate-12 pointer-events-none">”</div>
        </div>
      </motion.div>
    </section>
  );
}
