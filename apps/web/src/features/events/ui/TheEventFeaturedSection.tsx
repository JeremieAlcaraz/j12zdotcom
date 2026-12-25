import React, { useEffect } from 'react'
import { motion } from 'motion/react'
import { Calendar, MapPin, ArrowRight, Sparkles, CircleDollarSign } from 'lucide-react'
import type { EventCard as EventCardType } from '../model/types'
import { dispatchCatMessage } from '@features/shop/lib/catBus'
import { formatEventDate } from '../lib/formatDate'
import EventLevelBadge from './EventLevelBadge'

interface TheEventFeaturedSectionProps {
  event: EventCardType
  /** Vrai quand aucune autre section ne porte le titre principal de la page. */
  isPageTitle?: boolean
}

export default function TheEventFeaturedSection({ event, isPageTitle = false }: TheEventFeaturedSectionProps) {
  const Title = isPageTitle ? 'h1' : 'h2'
  const imageSrc = event.image?.trim() || '/og-image.jpg'

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dispatchCatMessage("L'événement du moment est là ! 🌟", 4000)
    }, 4500)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <section
      className="min-h-[calc(100vh-4rem)] flex flex-col justify-center py-12"
      style={{ backgroundColor: 'var(--event-page-bg, var(--color-base-100))' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[38fr_62fr] gap-8 lg:gap-12 items-center relative">

          {/* ── Petits cœurs décoratifs dans le gap ─────────── */}
          {[
            { size: 22, top: '18%', left: '36.5%', rotate: -15, opacity: 0.55, delay: 0.5  },
            { size: 14, top: '38%', left: '37.8%', rotate: 12,  opacity: 0.35, delay: 0.65 },
            { size: 18, top: '58%', left: '36.2%', rotate: -8,  opacity: 0.45, delay: 0.75 },
            { size: 10, top: '72%', left: '37.5%', rotate: 20,  opacity: 0.3,  delay: 0.85 },
            { size: 16, top: '48%', left: '38.6%', rotate: -22, opacity: 0.4,  delay: 0.7  },
          ].map((h, i) => (
            <motion.svg
              key={i}
              initial={{ opacity: 0, scale: 0.3, rotate: h.rotate - 10 }}
              animate={{ opacity: h.opacity, scale: 1, rotate: h.rotate }}
              transition={{ delay: h.delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              width={h.size}
              height={h.size}
              viewBox="0 0 24 24"
              fill="var(--ds-primary)"
              className="absolute hidden lg:block pointer-events-none select-none z-10"
              style={{ top: h.top, left: h.left }}
            >
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
            </motion.svg>
          ))}

          {/* ── Colonne gauche : typographie ───────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            {/* Badge */}
            <div
              className="inline-flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full text-[0.7rem] font-bold uppercase tracking-widest"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--ds-primary) 12%, transparent)',
                color: 'var(--ds-primary-ink)',
                border: '1px solid color-mix(in srgb, var(--ds-primary) 25%, transparent)',
              }}
            >
              <Sparkles className="h-2.5 w-2.5" />
              Prochain événement
            </div>

            {/* THE Event. */}
            <div className="leading-none select-none">
              <span
                className="block font-black font-display tracking-tight"
                style={{
                  fontSize: 'clamp(3.2rem, 6vw, 6.5rem)',
                  color: 'var(--ds-text)',
                  lineHeight: 0.9,
                }}
              >
                THE
              </span>
              <span
                className="block font-black font-display tracking-tight"
                style={{
                  fontSize: 'clamp(3.2rem, 6vw, 6.5rem)',
                  color: 'var(--ds-primary-ink)',
                  lineHeight: 0.9,
                }}
              >
                Event.
              </span>
            </div>

            {/* Titre de l'event */}
            <div className="flex flex-col gap-2">
              <Title
                className="font-display font-bold leading-snug relative w-fit"
                style={{
                  fontSize: 'clamp(1.5rem, 2.4vw, 2rem)',
                  color: 'var(--ds-text)',
                  maxWidth: '28ch',
                  borderBottom: '2px solid color-mix(in srgb, var(--ds-primary) 25%, transparent)',
                  paddingBottom: '6px',
                }}
              >
                {event.title}
              </Title>
              {event.excerpt && (
                <p
                  className="font-sans leading-relaxed"
                  style={{
                    fontSize: 'clamp(0.85rem, 1.1vw, 0.95rem)',
                    color: 'var(--card-text-muted)',
                    maxWidth: '40ch',
                  }}
                >
                  {event.excerpt}
                </p>
              )}
            </div>

            {/* Meta */}
            <div className="flex flex-wrap gap-2">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--ds-text) 7%, transparent)',
                  color: 'var(--card-text-muted)',
                }}
              >
                <Calendar className="h-3 w-3 shrink-0" />
                {formatEventDate(event.eventDate)}
              </span>
              {event.location && (
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--ds-text) 7%, transparent)',
                    color: 'var(--card-text-muted)',
                  }}
                >
                  <MapPin className="h-3 w-3 shrink-0" />
                  {event.location}
                </span>
              )}
              {event.level ? <EventLevelBadge level={event.level} /> : null}
              {event.prerequisites?.paidToolsRequired ? (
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

            {/* CTA */}
            <motion.a
              href={`/events/${event.id}`}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-3 self-start w-fit px-10 py-5 rounded-2xl font-bold text-lg"
              style={{
                backgroundColor: 'var(--event-join-btn-bg, var(--ds-primary))',
                color: 'var(--event-join-btn-text, white)',
                boxShadow: '0 4px 20px color-mix(in srgb, var(--ds-primary) 25%, transparent)',
              }}
              onMouseEnter={() => dispatchCatMessage("Oh là là, ça a l'air incroyable ! 🤩", 3000)}
            >
              Je veux en savoir plus !
              <ArrowRight className="h-4 w-4" />
            </motion.a>
          </motion.div>

          {/* ── Colonne droite : image ──────────────────────────── */}
          <a href={`/events/${event.id}`} className="block">
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12, rotate: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 2 }}
            transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ rotate: 0, scale: 1.015, y: -2 }}
            onMouseEnter={() => dispatchCatMessage(`Waouh… ${event.title} 😻 ça a l'air trop bien !`, 3500)}
            className="group relative overflow-hidden cursor-pointer"
            style={{
              borderRadius: '2.5rem',
              aspectRatio: '4 / 3',
              boxShadow: '0 12px 48px color-mix(in srgb, var(--ds-text) 10%, transparent)',
            }}
          >
            <motion.img
              src={imageSrc}
              alt={event.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              referrerPolicy="no-referrer"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Brouillard doux — bords qui respirent */}
            <div className="absolute inset-0 pointer-events-none" style={{
              background: `linear-gradient(to bottom,
                color-mix(in srgb, var(--event-page-bg) 30%, transparent) 0%,
                transparent 18%,
                transparent 75%,
                color-mix(in srgb, var(--event-page-bg) 35%, transparent) 100%)`
            }} />
            <div className="absolute inset-0 pointer-events-none" style={{
              background: `linear-gradient(to right,
                color-mix(in srgb, var(--event-page-bg) 22%, transparent) 0%,
                transparent 15%,
                transparent 85%,
                color-mix(in srgb, var(--event-page-bg) 22%, transparent) 100%)`
            }} />
          </motion.div>
          </a>

        </div>
      </div>
    </section>
  )
}
