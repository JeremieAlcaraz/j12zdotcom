import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import type { EventCard as EventCardType } from '../model/types';
import EventCard from './EventCard';
import { HandDrawnArrow, HandDrawnUnderline } from './HandDrawnIcons';
import GodzillaLazyMode from '@assets/img_opt/godzilla-todoux-lazy-mode.svg?url';
import { dispatchCatMessage, clearCatMessage } from '@features/shop/lib/catBus';

const HERO_CAT_MESSAGES = [
  "Cet événement a l'air génial ! 🎉",
  "Oh, ça donne envie d'y aller !",
  "Je note la date dans mon agenda 📅",
  "Une belle communauté t'attend 🌸",
  "On y va ensemble ? 🐾",
  "Ça a l'air trop chouette !",
  "Un événement à ne pas manquer ✨",
]

const pickCatMessage = (seed: string) =>
  HERO_CAT_MESSAGES[seed.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) % HERO_CAT_MESSAGES.length, 0)]

interface EventsHeroSectionProps {
  upcomingEvents: EventCardType[];
}

export default function EventsHeroSection({ upcomingEvents }: EventsHeroSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });

  useEffect(() => {
    dispatchCatMessage("Des événements à ne pas manquer ! 🎉", 4000)
  }, []);

  const opacity = useTransform(scrollXProgress, [0, 0.1], [1, 0]);

  return (
    <section
      className="relative overflow-visible pt-10 pb-8 md:pt-12 md:pb-10"
      style={{ backgroundColor: 'var(--event-page-bg, var(--color-base-100))' }}
    >
      <div className="relative z-10 mx-auto mb-6 flex max-w-7xl items-end justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold font-display mb-2 relative inline-block"
            style={{ color: 'var(--ds-text)' }}
          >
            Événements à venir
            <div className="absolute -bottom-2 left-0 w-full" style={{ color: 'var(--ds-primary)' }}>
              <HandDrawnUnderline className="w-full h-3" />
            </div>
          </motion.h1>
          <p className="mt-4 max-w-md" style={{ color: 'var(--card-text-muted)' }}>
            Découvrez ce qui se passe autour de vous. Rejoignez des communautés qui partagent votre passion.
          </p>
        </div>

        <div className="hidden md:flex flex-1 justify-center">
          <div style={{ transform: 'translateY(calc(20% - 60px)) translateX(-62%) scale(1.7)' }}>
            <motion.img
              src={GodzillaLazyMode}
              alt="Godzilla lazy mode"
              className="h-48 w-auto godzilla-themed"
              animate={{ y: [0, -8, 0], rotate: [0, -1, 0, 1, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </div>

        <a href="/events/calendar" className="hidden min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 font-semibold transition-colors group md:flex" style={{ color: 'var(--ds-primary-ink)' }}>
          <span>Tout voir</span>
          <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </a>
      </div>

      {/* Horizontal Scroll Container - Full viewport width */}
      <div className="w-screen relative left-[50%] right-[50%] -ml-[50vw] -mr-[50vw]">
        {/* Scroll Indicator Arrow */}
        <motion.div
          style={{ opacity }}
          className="absolute right-12 -bottom-8 z-20 pointer-events-none hidden lg:block"
        >
          <div className="relative flex flex-col items-center">
            <HandDrawnArrow className="w-24 h-12 -scale-y-100 -rotate-12" style={{ color: 'var(--card-text-muted)' }} />
            <span className="mt-2 whitespace-nowrap font-handwriting text-sm font-semibold" style={{ color: 'var(--card-text-muted)' }}>
              Scrollez pour explorer
            </span>
          </div>
        </motion.div>

        <div
          ref={scrollRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-10 pt-2"
          style={{ paddingLeft: 'max(1rem, calc((100vw - 80rem) / 2 + 2rem))', paddingRight: '1rem' }}
        >
          {upcomingEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: index * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex-none w-[85vw] sm:w-[400px] snap-center"
              onMouseEnter={() => dispatchCatMessage(pickCatMessage(event.id), 4000)}
              onMouseLeave={() => clearCatMessage()}
            >
              <EventCard {...event} />
            </motion.div>
          ))}

          {/* "See More" Card */}
          <div className="flex-none w-[200px] snap-center flex items-center justify-center">
            <a href="/events/calendar" className="group flex flex-col items-center gap-4 p-8 rounded-[32px] border-2 border-dashed transition-all w-full h-full justify-center" style={{ borderColor: 'var(--card-border)' }}>
              <div className="h-12 w-12 rounded-full shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform" style={{ backgroundColor: 'var(--event-card-bg)', color: 'var(--ds-primary-ink)' }}>
                <ChevronRight className="h-6 w-6" />
              </div>
              <span className="font-bold transition-colors" style={{ color: 'var(--card-text-muted)' }}>Tout voir</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
