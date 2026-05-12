import { motion } from "motion/react";

export function AboutPhilosophy() {
  return (
    <section className="py-32 px-6 max-w-7xl mx-auto" id="pourquoi">
      <div className="flex flex-col md:flex-row-reverse items-center gap-16 lg:gap-32">
        
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex-1 space-y-10"
        >
          <div className="space-y-4">
            <span className="text-coral font-bold text-sm tracking-widest uppercase">Mon Manifeste</span>
            <h2 className="font-serif text-5xl md:text-6xl text-ink leading-tight">
              Revoir notre rapport à <span className="relative inline-block">
                l'énergie
                <svg className="absolute -bottom-2 left-0 w-full h-2 text-peach" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5 Q 25 0, 50 5 T 100 5" stroke="currentColor" strokeWidth="4" fill="none" /></svg>
              </span>
            </h2>
          </div>
          
          <div className="space-y-8 text-xl text-ink/70 font-light leading-relaxed">
            <p className="border-l-4 border-peach pl-8 py-2 italic font-serif text-2xl text-ink/80">
              "Je ne crois pas à la productivité qui brise, mais à celle qui soutient."
            </p>
            <div className="space-y-6">
              <p>
                Mon rapport à la santé et à mes propres limites a profondément façonné ma vision du travail. J'ai compris que l'énergie n'est pas inépuisable et que la productivité ne devrait jamais être une course contre la montre.
              </p>
              <p>
                Je conçois des méthodes et des outils qui <span className="text-ink font-medium">respectent l'humain</span> avant d'optimiser la machine. Mon but ? Aider les autres à accomplir ce qui compte, sans s'épuiser en chemin.
              </p>
            </div>
          </div>

          <div className="pt-6">
            <a 
              href="#" 
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-peach/30 text-ink hover:bg-peach/50 transition-all font-semibold"
            >
              Découvrir la productivité douce
              <motion.span 
                animate={{ x: [0, 5, 0] }} 
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </motion.span>
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 2 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 w-full max-w-lg"
        >
          <div className="relative">
            {/* Background decorative frame */}
            <div className="absolute -inset-4 border border-ink/5 rounded-[3rem] -rotate-3 pointer-events-none" />
            
            <div className="aspect-square rounded-[2.5rem] bg-white p-6 shadow-2xl shadow-ink/5 border border-ink/5 flex flex-col items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-tr from-sage/10 to-lavender/5 opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
              
              <div className="text-center space-y-4 relative z-10 p-10 rounded-[2rem] bg-white/60 backdrop-blur-md border border-white/80 shadow-sm max-w-sm">
                <div className="w-16 h-16 bg-sage/40 rounded-full mx-auto flex items-center justify-center text-ink/40 mb-2">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h.01"/><path d="M7 10v4a5 5 0 0 1 10 0v-4"/><path d="M12 4v2"/><path d="M18 7l-1 1"/><path d="M6 7l1 1"/></svg>
                </div>
                <p className="text-xs font-bold text-ink/30 uppercase tracking-[0.2em]">En action</p>
                <p className="text-lg text-ink/70 font-serif italic leading-snug">
                  Un moment de transmission, de clarté et de sourires partagés.
                </p>
              </div>
              
              {/* Floating "Note" element */}
              <div className="absolute top-6 right-6 px-4 py-2 bg-honey text-cream text-[10px] uppercase font-bold tracking-widest rounded-lg rotate-12 shadow-md">
                L'humain d'abord
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
