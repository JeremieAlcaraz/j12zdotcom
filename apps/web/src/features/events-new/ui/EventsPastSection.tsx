import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';
import type { EventCard as EventCardType } from '../model/types';
import EventCard from './EventCard';

interface EventsPastSectionProps {
  pastEvents: EventCardType[];
}

export default function EventsPastSection({ pastEvents }: EventsPastSectionProps) {
  const INITIAL_VISIBLE = 8;
  const LOAD_STEP = 4;
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(() => Math.min(INITIAL_VISIBLE, pastEvents.length));

  useEffect(() => {
    setVisibleCount(Math.min(INITIAL_VISIBLE, pastEvents.length));
  }, [pastEvents.length]);

  const hasMore = visibleCount < pastEvents.length;
  const visibleEvents = useMemo(() => pastEvents.slice(0, visibleCount), [pastEvents, visibleCount]);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + LOAD_STEP, pastEvents.length));
  }, [pastEvents.length]);

  useEffect(() => {
    if (!hasMore || !sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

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
            className="rounded-full px-6 py-3 font-semibold transition-all hover:opacity-90"
            style={{
              color: 'var(--event-replay-color)',
              backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 14%, transparent)',
              border: '1px solid color-mix(in srgb, var(--event-replay-color) 34%, transparent)',
            }}
          >
            Charger plus d'événements
          </button>
        </div>
      )}

      <div ref={sentinelRef} aria-hidden="true" className="h-2 w-full" />
    </section>
  );
}
