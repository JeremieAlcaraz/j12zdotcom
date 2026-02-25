import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Calendar, ArrowRight, PlayCircle } from 'lucide-react';

interface EventCardProps {
  id: string;
  title: string;
  date: string;
  location?: string;
  image: string;
  category?: string;
  isPast?: boolean;
}

export default function EventCard({ id, title, date, location, image, category, isPast = false }: EventCardProps) {
  return (
    <a href={`/events-new/${id}`} className="block h-full">
      <motion.div
        whileHover={{ scale: 1.02, y: -5 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={`group relative h-full flex flex-col overflow-hidden rounded-[32px] bg-white border border-gray-100 ${isPast ? 'shadow-sm hover:shadow-md' : 'soft-shadow hover:shadow-xl'} transition-all duration-300`}
      >
        <div className={`relative overflow-hidden ${isPast ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
          <img
            src={image}
            alt={title}
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 ${isPast ? '' : ''}`}
            referrerPolicy="no-referrer"
          />
          {category && !isPast && (
            <div className="absolute top-4 right-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gray-900 backdrop-blur-sm shadow-sm">
              {category}
            </div>
          )}

          {!isPast && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-40" />
          )}
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className={`mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${isPast ? 'text-pink-500' : 'text-purple-600'}`}>
            <Calendar className="h-3 w-3" />
            <span>{date}</span>
          </div>

          <h3 className={`mb-2 text-xl font-bold leading-tight font-display transition-colors line-clamp-2 ${isPast ? 'text-gray-700' : 'text-gray-900 group-hover:text-purple-600'}`}>
            {title}
          </h3>

          <div className="mt-auto pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5 text-sm font-medium text-gray-500">
                <MapPin className="h-4 w-4" />
                <span className="line-clamp-1">{location}</span>
              </div>

              {!isPast && (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-50 text-purple-600 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:bg-purple-100">
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </div>

            {isPast && (
              <div className="w-full flex items-center justify-center gap-2 bg-pink-50 py-3 rounded-2xl text-pink-500 font-bold text-sm transition-colors group-hover:bg-pink-100">
                <PlayCircle className="h-4 w-4" />
                <span>Voir le replay</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </a>
  );
}
