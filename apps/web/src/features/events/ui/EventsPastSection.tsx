import React, { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import type { EventCard as EventCardType } from '../model/types';
import EventCard from './EventCard';
import { HandDrawnArrow, HandDrawnUnderline } from './HandDrawnIcons';
import { dispatchCatMessage, clearCatMessage } from '@features/shop/lib/catBus';

const PAST_CAT_MESSAGES = [
  "Un beau souvenir celui-là... 🎞️",
  "J'aurais adoré y être !",
  "Ah, les bons moments 🌸",
  "Ça devait être super !",
  "Une belle aventure passée ✨",
  "Dommage de l'avoir raté...",
]

const pickPastMessage = (seed: string) =>
  PAST_CAT_MESSAGES[seed.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) % PAST_CAT_MESSAGES.length, 0)]

interface EventsPastSectionProps {
  pastEvents: EventCardType[];
  /** Vrai quand aucune autre section ne porte le titre principal de la page. */
  isPageTitle?: boolean;
}

export default function EventsPastSection({ pastEvents, isPageTitle = false }: EventsPastSectionProps) {
  const Title = isPageTitle ? motion.h1 : motion.h2;
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });

  // Scroll to the right end on mount (most recent = rightmost)
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth - el.clientWidth;
    }
  }, []);

  // Arrow fades as user scrolls left
  const opacity = useTransform(scrollXProgress, [0.9, 1], [0, 1]);

  return (
    <section
      className="pt-12 pb-12 relative overflow-visible"
      style={{ backgroundColor: 'var(--event-page-bg, var(--color-base-100))' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <Title
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl md:text-5xl font-bold font-display mb-2 relative inline-block"
          style={{ color: 'var(--ds-text)' }}
        >
          Événements passés
          <div className="absolute -bottom-2 left-0 w-full" style={{ color: 'var(--event-replay-color, var(--ds-primary))' }}>
            <HandDrawnUnderline className="w-full h-3" />
          </div>
        </Title>
        <p className="mt-4 max-w-md" style={{ color: 'var(--card-text-muted)' }}>
          Remontez le temps et retrouvez les événements qui ont marqué la communauté.
        </p>
      </div>

      {/* Horizontal Scroll Container - Full viewport width */}
      <div className="w-screen relative left-[50%] right-[50%] -ml-[50vw] -mr-[50vw]">
        {/* Scroll Indicator Arrow - points left */}
        <motion.div
          style={{ opacity }}
          className="absolute left-12 -bottom-8 z-20 pointer-events-none hidden lg:block"
        >
          <div className="relative flex flex-col items-center">
            <HandDrawnArrow className="w-24 h-12 -scale-y-100 rotate-[192deg]" style={{ color: 'var(--card-text-muted)' }} />
            <span className="text-xs font-handwriting mt-2 whitespace-nowrap" style={{ color: 'var(--card-text-muted)' }}>
              Remontez dans le temps
            </span>
          </div>
        </motion.div>

        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-6 pb-12 pt-4 snap-x snap-mandatory no-scrollbar"
          style={{ paddingLeft: 'max(1rem, calc((100vw - 80rem) / 2 + 2rem))', paddingRight: '1rem' }}
        >
          {pastEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="flex-none w-[85vw] sm:w-[400px] snap-center"
              onMouseEnter={() => dispatchCatMessage(pickPastMessage(event.id), 4000)}
              onMouseLeave={() => clearCatMessage()}
            >
              <EventCard {...event} isPast={true} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
