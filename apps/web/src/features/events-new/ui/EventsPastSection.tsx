import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Loader2 } from 'lucide-react';
import type { EventCard as EventCardType } from '../model/types';
import EventCard from './EventCard';

interface EventsPastSectionProps {
  pastEvents: EventCardType[];
}

export default function EventsPastSection({ pastEvents }: EventsPastSectionProps) {
  const INITIAL_VISIBLE = 8;
  const LOAD_STEP = 8;
  const [visibleCount, setVisibleCount] = useState(() => Math.min(INITIAL_VISIBLE, pastEvents.length));
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    setVisibleCount(Math.min(INITIAL_VISIBLE, pastEvents.length));
  }, [pastEvents.length]);

  const hasMore = visibleCount < pastEvents.length;
  const visibleEvents = useMemo(() => pastEvents.slice(0, visibleCount), [pastEvents, visibleCount]);

  const loadMore = useCallback(() => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + LOAD_STEP, pastEvents.length));
      setIsLoadingMore(false);
    }, 50);
  }, [isLoadingMore, pastEvents.length]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 my-12">
      <div className="flex items-center gap-3 mb-8">
        <Calendar className="h-5 w-5" style={{ color: 'var(--ds-text)' }} />
        <h2 className="text-2xl font-bold font-display" style={{ color: 'var(--ds-text)' }}>Événements passés</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleEvents.map((event) => (
          <div key={event.id}>
            <EventCard {...event} isPast={true} />
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={isLoadingMore}
            className="group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
            style={{
              color: 'var(--event-replay-color)',
              backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 14%, transparent)',
              border: '1px solid color-mix(in srgb, var(--event-replay-color) 34%, transparent)',
            }}
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Chargement...
              </>
            ) : (
              "J'en veux plus !"
            )}
          </button>
        </div>
      )}
    </section>
  );
}
