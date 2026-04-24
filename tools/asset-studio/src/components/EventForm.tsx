import type { CoverFormat, Event, MascotPosture, MetaLayout, EventType } from '../types/event'

type EventFormProps = {
  event: Event
  coverFormat: CoverFormat
  onChange: (event: Event) => void
  onCoverFormatChange: (format: CoverFormat) => void
}

const EVENT_TYPES: EventType[] = ['Workshop', 'Notion Meetup', 'n8n Session', 'Webinar']
const POSTURES: MascotPosture[] = ['pointing', 'waving', 'neutral']
const META_LAYOUTS: MetaLayout[] = ['inline', 'badge', 'stack']
const MONTHS = ['JAN', 'FEV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOU', 'SEP', 'OCT', 'NOV', 'DEC']
const FORMATS = ['Online', 'Présentiel', 'Hybride']
const COVER_FORMATS: Array<{ value: CoverFormat; label: string }> = [
  { value: 'og', label: 'OG (1.91:1)' },
  { value: 'card', label: 'Card (4:3)' },
]

export function EventForm({ event, coverFormat, onChange, onCoverFormatChange }: EventFormProps) {
  const set = <K extends keyof Event>(key: K, value: Event[K]) =>
    onChange({ ...event, [key]: value })

  const setMeta = <K extends keyof Event['meta']>(key: K, value: Event['meta'][K]) =>
    onChange({ ...event, meta: { ...event.meta, [key]: key === 'day' ? String(value) : value } })

  return (
    <div style={{ width: 360 }}>

      <div style={{ padding: '32px 32px 32px 32px', background: 'white', borderRadius: 20, border: '1px solid #f3e8ff', boxShadow: '0 1px 3px rgba(88,28,135,0.06)' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 10, fontWeight: 600, color: '#c084fc', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 4px 0' }}>Générateur</p>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#3b0764', margin: 0 }}>Paramètres</h2>
        </div>

        <div style={{ height: 1, background: '#f3e8ff', margin: '0 0 24px 0' }} />

        {/* Type */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Type</label>
          <select
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            value={event.type}
            onChange={e => set('type', e.target.value)}
          >
            {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Format cover */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Format cover</label>
          <select
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            value={coverFormat}
            onChange={e => onCoverFormatChange(e.target.value as CoverFormat)}
          >
            {COVER_FORMATS.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>

        {/* Titre */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Titre</label>
          <textarea
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none', resize: 'none' }}
            rows={3}
            value={event.title}
            onChange={e => set('title', e.target.value)}
          />
        </div>

        {/* Sous-titre */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Sous-titre <span style={{ color: '#d8b4fe', fontWeight: 400, textTransform: 'none' }}>(optionnel)</span>
          </label>
          <input
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            value={event.subtitle ?? ''}
            onChange={e => set('subtitle', e.target.value || undefined)}
          />
        </div>

        <div style={{ height: 1, background: '#f3e8ff', margin: '0 0 24px 0' }} />

        {/* Jour / Mois / Année */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Jour</label>
            <input
              type="number"
              min={1} max={31}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
              value={event.meta.day}
              onChange={e => setMeta('day', e.target.value)}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>Mois</label>
            <select
              style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
              value={event.meta.month}
              onChange={e => setMeta('month', e.target.value)}
            >
              {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              Année <span style={{ color: '#d8b4fe', fontWeight: 400, textTransform: 'none' }}>(opt.)</span>
            </label>
            <input
              type="number"
              min={2024}
              max={2100}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
              value={event.meta.year ?? ''}
              onChange={e => setMeta('year', e.target.value || undefined)}
            />
          </div>
        </div>

        {/* Jour semaine */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Jour en lettres <span style={{ color: '#d8b4fe', fontWeight: 400, textTransform: 'none' }}>(opt.)</span>
          </label>
          <input
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            placeholder="Mardi"
            value={event.meta.weekday ?? ''}
            onChange={e => setMeta('weekday', e.target.value || undefined)}
          />
        </div>

        {/* Heure */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Heure <span style={{ color: '#d8b4fe', fontWeight: 400, textTransform: 'none' }}>(optionnel)</span>
          </label>
          <input
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            placeholder="19h00"
            value={event.meta.time ?? ''}
            onChange={e => setMeta('time', e.target.value || undefined)}
          />
        </div>

        {/* Lieu */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Lieu <span style={{ color: '#d8b4fe', fontWeight: 400, textTransform: 'none' }}>(optionnel)</span>
          </label>
          <input
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            placeholder="Online"
            value={event.meta.location ?? ''}
            onChange={e => setMeta('location', e.target.value || undefined)}
          />
        </div>

        {/* Format */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Format <span style={{ color: '#d8b4fe', fontWeight: 400, textTransform: 'none' }}>(opt.)</span>
          </label>
          <select
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            value={event.meta.format ?? ''}
            onChange={e => setMeta('format', e.target.value || undefined)}
          >
            <option value="">Non défini</option>
            {FORMATS.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>

        {/* Fuseau horaire */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
            Fuseau <span style={{ color: '#d8b4fe', fontWeight: 400, textTransform: 'none' }}>(opt.)</span>
          </label>
          <input
            style={{ width: '100%', padding: '10px 14px', borderRadius: 12, border: '1px solid #ede9fe', background: '#faf5ff', color: '#3b0764', fontSize: 14, outline: 'none' }}
            placeholder="CET / Europe/Paris"
            value={event.meta.timezone ?? ''}
            onChange={e => setMeta('timezone', e.target.value || undefined)}
          />
        </div>

        <div style={{ height: 1, background: '#f3e8ff', margin: '0 0 24px 0' }} />

        {/* Style meta */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>Style meta</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {META_LAYOUTS.map(l => (
              <button
                key={l}
                onClick={() => setMeta('layout', l)}
                style={{
                  flex: 1,
                  padding: '8px 0',
                  borderRadius: 10,
                  border: (event.meta.layout ?? 'inline') === l ? '1px solid #7c3aed' : '1px solid #ede9fe',
                  background: (event.meta.layout ?? 'inline') === l ? '#7c3aed' : 'white',
                  color: (event.meta.layout ?? 'inline') === l ? 'white' : '#a855f7',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Posture */}
        <div>
          <label style={{ display: 'block', fontSize: 10, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>Posture Todoux</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {POSTURES.map(p => (
              <button
                key={p}
                onClick={() => set('mascot', { posture: p })}
                style={{
                  flex: 1,
                  padding: '8px 0',
                  borderRadius: 10,
                  border: event.mascot?.posture === p ? '1px solid #ec4899' : '1px solid #ede9fe',
                  background: event.mascot?.posture === p ? '#ec4899' : 'white',
                  color: event.mascot?.posture === p ? 'white' : '#a855f7',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
