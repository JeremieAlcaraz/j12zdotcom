import React from 'react';
import { Calendar } from 'lucide-react';
import type { EventCard as EventCardType } from '../model/types';
import EventCard from './EventCard';

interface EventsPastSectionProps {
  pastEvents: EventCardType[];
}

export default function EventsPastSection({ pastEvents }: EventsPastSectionProps) {
  return (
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
  );
}
