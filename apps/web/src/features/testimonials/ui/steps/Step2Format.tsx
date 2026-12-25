import { PenLine, Video } from 'lucide-react'
import { motion } from 'motion/react'

interface Step2FormatProps {
  selectedType: 'text' | 'video' | undefined
  onSelect: (type: 'text' | 'video') => void
}

export default function Step2Format({ selectedType, onSelect }: Step2FormatProps) {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-display">Comment veux-tu témoigner ? 🎨</h2>
        <p style={{ color: 'var(--card-text-muted)' }}>Choisis le format qui te ressemble le plus.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
        {/* Text option */}
        <motion.button
          whileHover={{ scale: 1.02, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect('text')}
          type="button"
          className="p-8 rounded-3xl flex flex-col items-center gap-4 text-center transition-all"
          style={{
            backgroundColor: 'var(--event-card-bg)',
            border: selectedType === 'text' ? '3px solid var(--ds-primary)' : '3px solid var(--card-border)',
            boxShadow: selectedType === 'text' ? 'var(--card-shadow-xl)' : 'none',
          }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)',
              color: 'var(--ds-primary-ink)',
            }}
          >
            <PenLine size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold">✍️ Écrit</h3>
            <p className="text-sm mt-1" style={{ color: 'var(--card-text-muted)' }}>
              Prends ta plus belle plume et écris-nous un petit mot.
            </p>
          </div>
          {/* Coin badge */}
          <span
            className="inline-block text-sm font-bold px-3 py-1 rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)',
              color: 'var(--ds-primary-ink)',
            }}
          >
            +30 💜
          </span>
        </motion.button>

        {/* Video option */}
        <motion.button
          whileHover={{ scale: 1.02, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect('video')}
          type="button"
          className="p-8 rounded-3xl flex flex-col items-center gap-4 text-center transition-all"
          style={{
            backgroundColor: 'var(--event-card-bg)',
            border: selectedType === 'video' ? '3px solid var(--ds-primary)' : '3px solid var(--card-border)',
            boxShadow: selectedType === 'video' ? 'var(--card-shadow-xl)' : 'none',
          }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)',
              color: 'var(--ds-primary-ink)',
            }}
          >
            <Video size={32} />
          </div>
          <div>
            <h3 className="text-xl font-bold">🎥 Vidéo</h3>
            <p className="text-sm mt-1" style={{ color: 'var(--card-text-muted)' }}>
              Enregistre-toi ou colle un lien YouTube, Loom, Vimeo…
            </p>
          </div>
          {/* Coin badge */}
          <span
            className="inline-block text-sm font-bold px-3 py-1 rounded-full"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)',
              color: 'var(--ds-primary-ink)',
            }}
          >
            +60 💜
          </span>
        </motion.button>
      </div>
    </div>
  )
}
