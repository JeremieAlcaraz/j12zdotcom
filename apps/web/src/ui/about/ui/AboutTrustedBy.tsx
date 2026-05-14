import { motion } from "motion/react";
import { trustedBySection } from "./aboutPageData";

export function AboutTrustedBy() {
  return (
    <section className="py-16 overflow-hidden bg-white/40 border-y border-ink/5 relative">
      {/* Gradient masks for smooth edges */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-cream to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-cream to-transparent z-10" />
      
      <div className="max-w-7xl mx-auto px-6 mb-8 text-center">
        <p className="text-sm font-medium tracking-widest text-ink/40 uppercase">{trustedBySection.title}</p>
      </div>

      <div className="flex whitespace-nowrap">
        {/* Double the array for seamless infinite scrolling */}
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ ease: "linear", duration: 30, repeat: Infinity }}
          className="flex whitespace-nowrap items-center gap-16 xl:gap-24 px-8"
        >
          {[...trustedBySection.items, ...trustedBySection.items].map((item, idx) => (
            <div key={`${item.name}-${idx}`} className="flex h-16 w-44 flex-shrink-0 items-center justify-center px-6">
              <img
                src={item.logoSrc}
                alt={item.alt}
                className="about-brand-logo max-h-10 max-w-full object-contain opacity-45 transition-opacity duration-300 hover:opacity-75"
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
