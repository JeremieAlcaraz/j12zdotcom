import { useRef } from 'react'
import { User, Camera } from 'lucide-react'
import { motion } from 'motion/react'
import type { WizardData } from '../types'

interface Step1Props {
  data: { name: string; role?: string; avatar?: string }
  onUpdate: (d: Partial<WizardData>) => void
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export default function Step1Identity({ data, onUpdate }: Step1Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      onUpdate({ avatar: reader.result as string })
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-display">Qui es-tu ? ✨</h2>
        <p style={{ color: 'var(--card-text-muted)' }}>On aimerait mettre un visage sur ces jolis mots !</p>
      </div>

      <div className="flex flex-col items-center gap-6">
        {/* Avatar picker */}
        <div className="relative">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-32 h-32 rounded-3xl flex items-center justify-center overflow-hidden shadow-lg"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 20%, transparent)',
              border: '4px solid var(--card-border)',
            }}
          >
            {data.avatar ? (
              <img src={data.avatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : data.name ? (
              <span className="text-4xl font-bold" style={{ color: 'var(--ds-primary-ink)' }}>
                {getInitials(data.name)}
              </span>
            ) : (
              <User size={48} style={{ color: 'var(--ds-primary)', opacity: 0.5 }} />
            )}
          </motion.div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-2 -right-2 p-3 rounded-2xl shadow-md transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)' }}
            type="button"
            aria-label="Changer la photo"
          >
            <Camera size={20} />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
        </div>

        <div className="w-full max-w-md space-y-4">
          {/* Name — read-only, pre-filled from session */}
          <div className="space-y-2">
            <label className="text-sm font-semibold ml-1" style={{ color: 'var(--card-text-muted)' }}>
              Ton nom
            </label>
            <input
              type="text"
              value={data.name}
              readOnly
              className="w-full px-6 py-4 rounded-2xl outline-none opacity-60 cursor-not-allowed"
              style={{
                backgroundColor: 'var(--event-card-bg)',
                border: '2px solid var(--card-border)',
              }}
            />
          </div>

          {/* Role — editable */}
          <div className="space-y-2">
            <label className="text-sm font-semibold ml-1" style={{ color: 'var(--card-text-muted)' }}>
              Ton rôle ou entreprise (optionnel)
            </label>
            <input
              type="text"
              placeholder="Ex: Fondatrice chez Licorne SAS"
              value={data.role ?? ''}
              onChange={(e) => onUpdate({ role: e.target.value })}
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
      </div>
    </div>
  )
}
