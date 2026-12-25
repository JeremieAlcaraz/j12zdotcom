import type { WizardData } from '../types'

interface Step2VideoUrlProps {
  videoUrl: string
  videoDuration: number | undefined
  onUpdate: (d: Partial<WizardData>) => void
  onChangeFormat: () => void
}

const KNOWN_HOSTS = /youtube\.com|youtu\.be|loom\.com|vimeo\.com/i

function isValidUrl(val: string): boolean {
  if (!val) return false
  try {
    new URL(val)
    return true
  } catch {
    return false
  }
}

function getUrlDomain(val: string): string | null {
  try {
    return new URL(val).hostname
  } catch {
    return null
  }
}

export default function Step2VideoUrl({ videoUrl, videoDuration, onUpdate, onChangeFormat }: Step2VideoUrlProps) {
  const valid = isValidUrl(videoUrl)
  const knownHost = valid && KNOWN_HOSTS.test(videoUrl)
  const domain = valid ? getUrlDomain(videoUrl) : null

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-display">Ton témoignage vidéo 🎥</h2>
        <p style={{ color: 'var(--card-text-muted)' }}>
          Enregistre ta vidéo (YouTube, Loom, Vimeo…) et colle le lien ici.
        </p>
      </div>

      <div className="max-w-2xl mx-auto space-y-4">
        {/* URL input */}
        <div className="space-y-2">
          <label className="text-sm font-semibold ml-1" style={{ color: 'var(--card-text-muted)' }}>
            Lien de ta vidéo
          </label>
          <input
            type="url"
            placeholder="https://www.youtube.com/watch?v=…"
            value={videoUrl}
            onChange={(e) => onUpdate({ videoUrl: e.target.value })}
            className="w-full px-6 py-4 rounded-2xl outline-none transition-all"
            style={{
              backgroundColor: 'var(--event-card-bg)',
              border: `2px solid ${valid ? 'var(--ds-primary)' : 'var(--card-border)'}`,
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--ds-primary)')}
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = valid ? 'var(--ds-primary)' : 'var(--card-border)')
            }
          />

          {/* Preview badge — shown only for recognized hosts */}
          {valid && knownHost && domain && (
            <p className="text-sm font-semibold" style={{ color: 'var(--ds-primary-ink)' }}>
              ✓ Lien détecté — {domain}
            </p>
          )}

          {/* Duration note */}
          <p className="text-sm" style={{ color: 'var(--card-text-muted)' }}>
            ⏱ Ta vidéo doit faire 60 secondes maximum.
          </p>
        </div>

        {/* Duration input */}
        <div className="space-y-2">
          <label className="text-sm font-semibold ml-1" style={{ color: 'var(--card-text-muted)' }}>
            Durée en secondes (optionnel)
          </label>
          <input
            type="number"
            placeholder="Ex: 45"
            min={1}
            max={60}
            value={videoDuration ?? ''}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10)
              onUpdate({ videoDuration: isNaN(val) ? undefined : Math.min(60, Math.max(1, val)) })
            }}
            className="w-full px-6 py-4 rounded-2xl outline-none transition-all"
            style={{
              backgroundColor: 'var(--event-card-bg)',
              border: '2px solid var(--card-border)',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--ds-primary)')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--card-border)')}
          />
        </div>
      </div>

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
