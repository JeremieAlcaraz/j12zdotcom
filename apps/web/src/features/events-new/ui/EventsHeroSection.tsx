import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import type { EventCard as EventCardType } from '../model/types';
import EventCard from './EventCard';
import { HandDrawnArrow, HandDrawnUnderline } from './HandDrawnIcons';

interface EventsHeroSectionProps {
  upcomingEvents: EventCardType[];
}

export default function EventsHeroSection({ upcomingEvents }: EventsHeroSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });

  const opacity = useTransform(scrollXProgress, [0, 0.1], [1, 0]);

  return (
    <section className="pt-12 pb-12 relative overflow-visible">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 flex items-end justify-between relative z-10">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold font-display text-gray-900 mb-2 relative inline-block"
          >
            Événements à venir
            <div className="absolute -bottom-2 left-0 w-full text-purple-300">
              <HandDrawnUnderline className="w-full h-3" />
            </div>
          </motion.h1>
          <p className="text-gray-500 mt-4 max-w-md">
            Découvrez ce qui se passe autour de vous. Rejoignez des communautés qui partagent votre passion.
          </p>
        </div>

        <a href="/events-new/calendar" className="hidden md:flex items-center gap-2 text-purple-600 font-medium hover:text-purple-700 transition-colors cursor-pointer group">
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
            <HandDrawnArrow className="w-24 h-12 text-gray-400 -scale-y-100 -rotate-12" />
            <span className="text-xs font-handwriting text-gray-400 mt-2 whitespace-nowrap">
              Scrollez pour explorer
            </span>
          </div>
        </motion.div>

        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-6 px-4 sm:px-6 lg:px-8 pb-12 pt-4 snap-x snap-mandatory no-scrollbar"
        >
          {upcomingEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex-none w-[85vw] sm:w-[400px] snap-center first:pl-4 last:pr-4"
            >
              <EventCard {...event} />
            </motion.div>
          ))}

          {/* "See More" Card */}
          <div className="flex-none w-[200px] snap-center flex items-center justify-center">
            <a href="/events-new/calendar" className="group flex flex-col items-center gap-4 p-8 rounded-[32px] border-2 border-dashed border-gray-200 hover:border-purple-200 hover:bg-purple-50/50 transition-all w-full h-full justify-center">
              <div className="h-12 w-12 rounded-full bg-white shadow-sm flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                <ChevronRight className="h-6 w-6" />
              </div>
              <span className="font-bold text-gray-400 group-hover:text-purple-600 transition-colors">Tout voir</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
