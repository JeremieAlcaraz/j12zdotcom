import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Calendar, ArrowRight, PlayCircle, CircleDollarSign } from 'lucide-react';
import { formatEventDate } from '../lib/formatDate';
import type { EventCard as EventCardProps } from '../model/types';
import EventLevelBadge from './EventLevelBadge';

export default function EventCard({ id, title, eventDate, eventEndDate, location, image, category, isPast = false, excerpt, replayUrl, level, prerequisites }: EventCardProps) {
  const replayLabel = (() => {
    if (replayUrl) return null
    const endMs = eventEndDate ? new Date(eventEndDate).getTime() : new Date(eventDate).getTime()
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
    return Date.now() - endMs < sevenDaysMs ? 'Replay bientôt disponible' : 'Pas de replay 🥺'
  })()
  const truncatedTitle = title.split(/\s+/).slice(0, 4).join(' ') + (title.split(/\s+/).length > 4 ? '…' : '');
  const imageSrc = image?.trim() || '/og-image.jpg'

  return (
    <div className="group relative h-full">
      <a
        href={`/events/${id}`}
        className="absolute inset-0 z-10 rounded-[32px]"
        aria-label={`Voir l'événement ${title}`}
      />
      {(level || prerequisites?.paidToolsRequired) ? (
        <div className="absolute right-6 top-[calc(50%+1.5rem)] z-20 flex max-w-[calc(100%-3rem)] flex-wrap justify-end gap-2">
          {level ? <EventLevelBadge level={level} /> : null}
          {prerequisites?.paidToolsRequired ? (
            <span
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--ds-warning) 12%, var(--event-card-bg))',
                borderColor: 'color-mix(in srgb, var(--ds-warning) 40%, transparent)',
                color: 'color-mix(in srgb, var(--ds-warning) 65%, var(--ds-text))',
              }}
            >
              <CircleDollarSign aria-hidden="true" className="h-3.5 w-3.5" />
              Outil payant requis
            </span>
          ) : null}
        </div>
      ) : null}
      <motion.div
        whileHover={{ scale: 1.018, y: -6 }}
        whileTap={{ scale: 0.995 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="relative aspect-[2/3] h-auto grid grid-rows-2 overflow-hidden rounded-[32px] border border-[var(--card-border)] soft-shadow hover:shadow-[var(--card-shadow-xl)] transition-all duration-300"
        style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)', boxShadow: 'var(--event-card-glow)' }}
      >
        <div className="relative h-full overflow-hidden">
          <motion.img
            src={imageSrc}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            referrerPolicy="no-referrer"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)' }}
            initial={{ x: '-140%' }}
            whileHover={{ x: '340%' }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
          {category && !isPast && (
            <div
              className="absolute top-4 right-4 rounded-full px-3 py-1.5 text-sm font-bold uppercase tracking-wider shadow-sm backdrop-blur-sm"
              style={{ backgroundColor: 'var(--event-card-bg)', color: 'var(--ds-text)' }}
            >
              {category}
            </div>
          )}

          {!isPast && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-40" />
          )}
        </div>

        <div className="flex h-full min-h-0 flex-col p-6">
          <div
            className="mb-4 flex min-h-8 items-center gap-2 text-sm font-bold uppercase tracking-wider"
            style={{ color: 'var(--ds-primary-ink)' }}
          >
            <Calendar className="h-4 w-4" />
            <span>{formatEventDate(eventDate)}</span>
          </div>

          <h3
            className="mb-2 min-h-[3.5rem] text-xl font-bold leading-tight font-display transition-colors line-clamp-2"
            style={{ color: 'var(--ds-text)' }}
          >
            {truncatedTitle}
          </h3>

          <div className="min-h-[3.25rem]">
            {excerpt && (
              <p
                className="text-sm leading-relaxed line-clamp-2"
                style={{ color: 'var(--card-text-muted)' }}
              >
                {excerpt}
              </p>
            )}
          </div>

          <div className="mt-auto pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5 text-sm font-medium" style={{ color: 'var(--card-text-muted)' }}>
                <MapPin className="h-4 w-4" />
                <span className="line-clamp-1">{location}</span>
              </div>

              {!isPast && (
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-full opacity-0 transition-all duration-300 group-hover:opacity-100"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 10%, transparent)', color: 'var(--ds-primary-ink)' }}
                >
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </div>

            {isPast && (
              replayUrl ? (
                <a
                  href={replayUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="relative z-20 w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-colors"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 15%, transparent)', color: 'var(--event-replay-ink)' }}
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>Voir le replay</span>
                </a>
              ) : (
                <div
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--card-text-muted) 10%, transparent)', color: 'var(--card-text-muted)' }}
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>{replayLabel}</span>
                </div>
              )
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
