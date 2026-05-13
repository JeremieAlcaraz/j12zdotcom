import { motion } from 'motion/react'
import type { WizardData } from '../types'

interface Step2WrittenProps {
  quote: string
  onUpdate: (d: Partial<WizardData>) => void
  onChangeFormat: () => void
}

const MAX_CHARS = 500

export default function Step2Written({ quote, onUpdate, onChangeFormat }: Step2WrittenProps) {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-display">Ton message ✍️</h2>
        <p style={{ color: 'var(--card-text-muted)' }}>Dis-nous tout ce que tu as sur le cœur !</p>
      </div>

      <div className="relative max-w-2xl mx-auto">
        <textarea
          value={quote}
          onChange={(e) => onUpdate({ quote: e.target.value.slice(0, MAX_CHARS) })}
          placeholder="C'était vraiment génial parce que…"
          className="w-full h-64 p-8 rounded-3xl outline-none transition-all text-lg resize-none"
          style={{
            backgroundColor: 'var(--event-card-bg)',
            border: '2px solid var(--card-border)',
            boxShadow: 'var(--card-shadow-xl)',
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--ds-primary)')}
          onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--card-border)')}
        />
        <div className="absolute bottom-6 right-8 flex items-center gap-2">
          <span
            className="text-sm font-bold"
            style={{ color: quote.length >= MAX_CHARS ? '#f87171' : 'var(--card-text-muted)' }}
          >
            {quote.length} / {MAX_CHARS}
          </span>
          <div
            className="w-24 h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)' }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(quote.length / MAX_CHARS) * 100}%` }}
              className="h-full rounded-full"
              style={{
                backgroundColor: quote.length >= MAX_CHARS ? '#f87171' : 'var(--ds-primary)',
              }}
            />
          </div>
        </div>
      </div>

      {quote.length > 0 && quote.length < 10 && (
        <p className="text-center text-sm" style={{ color: 'var(--card-text-muted)' }}>
          Encore {10 - quote.length} caractère{10 - quote.length > 1 ? 's' : ''} minimum…
        </p>
      )}

      <div className="text-center">
        <button
          type="button"
          onClick={onChangeFormat}
          className="text-sm underline underline-offset-2 transition-opacity hover:opacity-70"
          style={{ color: 'var(--card-text-muted)' }}
        >
          Changer de format
        </button>
      </div>
    </div>
  )
}
