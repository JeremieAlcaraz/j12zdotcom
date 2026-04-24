import { Link } from 'react-router-dom'
import { CoverSVG } from '../components/svg/CoverSVG'
import { demoEvents } from '../data/demoEvents'
import type { Event } from '../types/event'

function uniqMeta(values: Array<string | undefined>): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const value of values) {
    if (!value) continue
    const key = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(value)
  }
  return out
}

function DemoCard({ event }: { event: Event }) {
  return (
    <article style={{
      background: '#ffffff',
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 4px 24px rgba(90, 40, 140, 0.10)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Cover SVG animé — responsive via viewBox */}
      <CoverSVG event={event} style={{ width: '100%', height: 'auto' }} />

      {/* Métadonnées */}
      <div style={{ padding: '20px 24px 24px' }}>
        <span style={{
          display: 'inline-block',
          background: '#fce7f3',
          color: '#be185d',
          fontSize: '11px',
          fontWeight: '700',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          padding: '4px 10px',
          borderRadius: '20px',
          marginBottom: '10px',
        }}>
          {event.type}
        </span>
        <h2 style={{
          fontSize: '18px',
          fontWeight: '800',
          color: '#3b1f6e',
          lineHeight: 1.3,
          marginBottom: '6px',
        }}>
          {event.title}
        </h2>
        {event.subtitle && (
          <p style={{ fontSize: '14px', color: '#6b4f9e', opacity: 0.8 }}>
            {event.subtitle}
          </p>
        )}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          marginTop: '14px',
          fontSize: '13px',
          color: '#9ca3af',
          fontWeight: '500',
        }}>
          <span>📅 {event.meta.weekday ? `${event.meta.weekday} · ` : ''}{event.meta.day} {event.meta.month}</span>
          {event.meta.time && <span>🕐 {event.meta.time}</span>}
          {uniqMeta([event.meta.format, event.meta.location]).map((value, idx) => (
            <span key={`${value}-${idx}`}>{idx === 0 ? '🧭' : '📍'} {value}</span>
          ))}
          {event.meta.timezone && <span>🌍 {event.meta.timezone}</span>}
        </div>
      </div>
    </article>
  )
}

export function DemoPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#f5f0ff' }}>
      {/* Header */}
      <header style={{
        padding: '24px 48px',
        background: '#ffffff',
        borderBottom: '1px solid #ede9fe',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
      }}>
        <span style={{ fontSize: '24px' }}>🎨</span>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#3b1f6e' }}>
            Event Cover — Demo
          </h1>
          <p style={{ fontSize: '13px', color: '#9ca3af', marginTop: '2px' }}>
            3 covers animés — SVG inline, prêts pour le site
          </p>
        </div>
        <Link to="/" style={{
          marginLeft: 'auto',
          fontSize: '13px',
          color: '#7c3aed',
          fontWeight: '600',
          textDecoration: 'none',
          padding: '8px 16px',
          background: '#ede9fe',
          borderRadius: '8px',
        }}>
          ← Éditeur
        </Link>
      </header>

      {/* Grille 3 cards */}
      <main style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '48px 24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: '32px',
      }}>
        {demoEvents.map((event, i) => (
          <DemoCard key={i} event={event} />
        ))}
      </main>

      {/* Footer note */}
      <footer style={{
        textAlign: 'center',
        padding: '24px',
        fontSize: '12px',
        color: '#c4b5fd',
      }}>
        Covers générés en SVG pur — animables, exportables en PNG
      </footer>
    </div>
  )
}
