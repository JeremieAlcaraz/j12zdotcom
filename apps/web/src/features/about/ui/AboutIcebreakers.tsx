import { motion } from "motion/react";
import { aboutIcebreakersSection } from "./aboutPageData";

export function AboutIcebreakers() {
  return (
    <section className="py-32 px-6 max-w-6xl mx-auto" id="icebreakers">
      <div className="mb-20 text-center md:text-left">
        <span className="inline-block px-4 py-1.5 rounded-full bg-lavender text-ink/70 text-xs tracking-[0.2em] font-bold uppercase mb-6 shadow-sm">
          {aboutIcebreakersSection.eyebrow}
        </span>
        <h2 className="font-serif text-5xl md:text-7xl text-ink leading-[1.1]">{aboutIcebreakersSection.title.beforeHighlight} <span className="text-coral italic">{aboutIcebreakersSection.title.highlight}</span> {aboutIcebreakersSection.title.afterHighlight}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 auto-rows-min">
        {aboutIcebreakersSection.items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ 
              delay: index * 0.1, 
              duration: 0.8,
              ease: [0.22, 1, 0.36, 1]
            }}
            whileHover={{ 
              y: -8,
              boxShadow: "0 20px 40px -20px rgba(0,0,0,0.1)",
              transition: { duration: 0.3 }
            }}
            className={`group relative p-10 rounded-[2.5rem] flex flex-col items-start gap-8 cursor-default border border-ink/5 overflow-hidden transition-all duration-500 ${item.color} ${item.span}`}
          >
            {/* Background sparkle visual */}
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 blur-2xl rounded-full group-hover:scale-150 transition-transform duration-700" />
            
            <div className="relative p-4 bg-white/60 rounded-2xl text-ink/80 shadow-sm border border-white/80 group-hover:rotate-12 transition-transform duration-500">
              <item.icon size={28} strokeWidth={1.5} />
            </div>

            <p className="relative text-2xl md:text-3xl font-serif text-ink/80 leading-[1.3] tracking-tight">
              "{item.text}"
            </p>

            <div className="mt-auto pt-4 self-end">
              <div className="w-8 h-1 bg-ink/10 rounded-full group-hover:w-16 group-hover:bg-coral transition-all duration-500" />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
