import { motion } from "motion/react";
import { aboutTimelineSection } from "./aboutPageData";

export function AboutTimeline() {
  return (
    <section className="py-32 px-6 max-w-4xl mx-auto" id="parcours">
      <div className="mb-24 text-center">
        <span className="text-honey font-bold text-xs tracking-[0.3em] uppercase mb-4 block">{aboutTimelineSection.eyebrow}</span>
        <h2 className="font-serif text-5xl md:text-6xl text-ink tracking-tight">{aboutTimelineSection.title}</h2>
      </div>

      <div className="about-timeline-list relative border-l border-ink/5 space-y-20 max-w-2xl mx-auto">
        {/* Animated Line Cover */}
        <motion.div 
          initial={{ height: 0 }}
          whileInView={{ height: "100%" }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute left-[-1px] top-0 w-[2px] bg-gradient-to-b from-coral via-honey to-sage origin-top"
        />

        {aboutTimelineSection.items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: index * 0.1, duration: 0.8 }}
            className="relative group"
          >
            {/* Timeline Marker */}
            <div className="about-timeline-marker absolute top-1 w-10 h-10 rounded-full bg-cream border border-ink/5 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:border-coral transition-all duration-500 z-10">
              <div className="w-2 h-2 rounded-full bg-ink/10 group-hover:bg-coral transition-colors" />
            </div>
            
            <div className="space-y-4">
              <div className="inline-block px-3 py-1 rounded bg-white text-ink/40 text-[10px] font-black uppercase tracking-[0.2em] border border-ink/5 shadow-sm">
                {item.year}
              </div>
              <h3 className="font-serif text-3xl text-ink tracking-tight group-hover:text-ink/70 transition-colors">{item.title}</h3>
              <p className="text-ink/50 text-xl font-light leading-relaxed">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 }}
        className="mt-24 text-center"
      >
        <button type="button" className="px-10 py-5 rounded-full bg-white text-ink hover:bg-ink hover:text-white transition-all duration-500 font-bold text-lg border border-ink/5 shadow-xl shadow-ink/5 group italic">
          {aboutTimelineSection.cta} <span className="not-italic inline-block group-hover:translate-x-1 transition-transform ml-2">→</span>
        </button>
      </motion.div>
    </section>
  );
}
