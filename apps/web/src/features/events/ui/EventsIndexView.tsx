import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ChevronRight, Calendar } from 'lucide-react';
import type { EventCard as EventCardType } from '../model/types';
import EventCard from './EventCard';
import { HandDrawnArrow, HandDrawnUnderline } from './HandDrawnIcons';

interface EventsIndexViewProps {
  upcomingEvents: EventCardType[];
  pastEvents: EventCardType[];
}

export default function EventsIndexView({ upcomingEvents, pastEvents }: EventsIndexViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });

  const opacity = useTransform(scrollXProgress, [0, 0.1], [1, 0]);

  return (
    <div className="min-h-screen bg-pastel-bg pb-20 overflow-x-hidden">
      {/* Hero / Upcoming Section */}
      <section className="relative overflow-hidden pt-10 pb-8 md:pt-12 md:pb-10">
        <div className="relative z-10 mx-auto mb-6 flex max-w-7xl items-end justify-between px-4 sm:px-6 lg:px-8">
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

          <a href="/events/calendar" className="hidden min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 font-semibold text-purple-600 transition-colors hover:text-purple-700 group md:flex">
            <span>Tout voir</span>
            <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Horizontal Scroll Container */}
        <div className="relative w-full">
          {/* Scroll Indicator Arrow */}
          <motion.div
            style={{ opacity }}
            className="absolute right-12 -bottom-8 z-20 pointer-events-none hidden lg:block"
          >
            <div className="relative flex flex-col items-center">
              <HandDrawnArrow className="w-24 h-12 text-gray-400 -scale-y-100 -rotate-12" />
              <span className="mt-2 whitespace-nowrap font-handwriting text-sm font-semibold text-gray-500">
                Scrollez pour explorer
              </span>
            </div>
          </motion.div>

          <div
            ref={scrollRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-10 pt-2 sm:px-6 lg:px-8"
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
              <a href="/events/calendar" className="group flex flex-col items-center gap-4 p-8 rounded-[32px] border-2 border-dashed border-gray-200 hover:border-purple-200 hover:bg-purple-50/50 transition-all w-full h-full justify-center">
                <div className="h-12 w-12 rounded-full bg-white shadow-sm flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                  <ChevronRight className="h-6 w-6" />
                </div>
                <span className="font-bold text-gray-400 group-hover:text-purple-600 transition-colors">Tout voir</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Past Events Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 my-12">
        <div className="flex items-center gap-3 mb-8 opacity-60 hover:opacity-100 transition-opacity">
          <Calendar className="h-5 w-5 text-gray-400" />
          <h2 className="text-2xl font-bold font-display text-gray-900">Événements passés</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pastEvents.map((event) => (
            <div key={event.id}>
              <EventCard {...event} isPast={true} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
