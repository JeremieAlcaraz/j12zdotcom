import { CheckCircle2, User } from 'lucide-react'
import { motion } from 'motion/react'
import type { WizardData } from '../types'
import StarRating from '../StarRating'

interface Step4ReviewProps {
  data: Partial<WizardData>
  isSubmitting: boolean
  onConfirm: () => void
  error?: string | null
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export default function Step4Review({ data, isSubmitting, onConfirm, error }: Step4ReviewProps) {
  const coins = data.type === 'video' ? 60 : 30

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-display">Dernière vérification ! 👀</h2>
        <p style={{ color: 'var(--card-text-muted)' }}>Tout semble parfait ?</p>
      </div>

      <div
        className="max-w-2xl mx-auto rounded-[40px] p-8 space-y-8"
        style={{
          backgroundColor: 'var(--event-card-bg)',
          border: '1.5px solid var(--card-border)',
          boxShadow: 'var(--card-shadow-xl)',
        }}
      >
        {/* Identity + rating row */}
        <div className="flex items-center gap-6 flex-wrap">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center overflow-hidden flex-shrink-0"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 20%, transparent)',
              border: '2px solid var(--card-border)',
            }}
          >
            {data.avatar ? (
              <img src={data.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : data.name ? (
              <span className="text-2xl font-bold" style={{ color: 'var(--ds-primary-ink)' }}>
                {getInitials(data.name)}
              </span>
            ) : (
              <User size={32} style={{ color: 'var(--ds-primary)', opacity: 0.5 }} />
            )}
          </div>

          <div>
            <h3 className="text-2xl font-bold">{data.name}</h3>
            <p style={{ color: 'var(--card-text-muted)' }}>{data.role ?? 'Client(e) heureux(se)'}</p>
          </div>

          {/* Type badge */}
          <span
            className="ml-auto text-sm font-bold px-3 py-1 rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)',
              color: 'var(--ds-primary-ink)',
            }}
          >
            {data.type === 'video' ? '🎥 Vidéo' : '✍️ Écrit'}
          </span>
        </div>

        {/* Stars */}
        <div className="flex justify-center">
          <StarRating rating={data.rating ?? null} onChange={() => {}} readonly />
        </div>

        {/* Content preview */}
        <div
          className="p-6 rounded-3xl"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--ds-primary) 5%, transparent)',
            border: '1.5px solid var(--card-border)',
          }}
        >
          {data.type === 'text' ? (
            <p className="text-lg italic leading-relaxed">
              &ldquo;{data.quote}&rdquo;
            </p>
          ) : (
            <p className="text-sm break-all" style={{ color: 'var(--card-text-muted)' }}>
              {data.videoUrl && data.videoUrl.length > 60
                ? `${data.videoUrl.slice(0, 60)}…`
                : data.videoUrl}
            </p>
          )}
        </div>

        {/* Coin hint */}
        <p className="text-center text-sm" style={{ color: 'var(--card-text-muted)' }}>
          Une fois approuvé, tu gagneras{' '}
          <span className="font-bold" style={{ color: 'var(--ds-primary-ink)' }}>
            {coins} Love Coins 💜
          </span>
        </p>

        {/* Error */}
        {error && (
          <p className="text-center text-sm text-red-500 font-medium">{error}</p>
        )}

        {/* Submit */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={isSubmitting}
          onClick={onConfirm}
          type="button"
          className="w-full py-5 rounded-3xl text-xl font-bold flex items-center justify-center gap-3 transition-opacity disabled:opacity-50"
          style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)', boxShadow: 'var(--card-shadow-xl)' }}
        >
          {isSubmitting ? (
            <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <CheckCircle2 size={24} />
              Envoyer mon témoignage
            </>
          )}
        </motion.button>
      </div>
    </div>
  )
}
