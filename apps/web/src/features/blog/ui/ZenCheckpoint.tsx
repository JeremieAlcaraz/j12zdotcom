import React, { useState } from 'react'
import { Coffee } from 'lucide-react'

export default function ZenCheckpoint() {
  const [taken, setTaken] = useState(false)

  if (taken) {
    return (
      <div
        className="animate-fade-in my-8 rounded-2xl p-6 text-center"
        style={{
          backgroundColor: 'var(--blog-sky-bg)',
          border: '1px solid var(--blog-sky-border)',
        }}
      >
        <p className="font-serif text-lg italic" style={{ color: 'var(--blog-sky-ink)' }}>
          "Le calme est la plus haute forme de pouvoir."
        </p>
        <p className="mt-2 text-xs uppercase tracking-wide" style={{ color: 'var(--blog-sky-ink)' }}>
          Merci d'avoir pris ce temps.
        </p>
      </div>
    )
  }

  return (
    <div
      className="my-8 flex flex-col items-center rounded-2xl p-8 text-center"
      style={{
        backgroundColor: 'var(--blog-card-bg-subtle)',
        border: '1px solid var(--blog-card-border)',
      }}
    >
      <Coffee className="mb-3 h-8 w-8" style={{ color: 'var(--blog-text-light)' }} />
      <h4 className="mb-2 font-bold" style={{ color: 'var(--blog-text)' }}>
        Pause Lecture
      </h4>
      <p className="mb-4 max-w-sm text-sm" style={{ color: 'var(--blog-text-muted)' }}>
        Vous êtes à la moitié de l'article. Prenez une grande inspiration. Tout va bien.
      </p>
      <button
        onClick={() => setTaken(true)}
        className="rounded-full px-6 py-2 text-sm font-bold transition-all"
        style={{
          backgroundColor: 'var(--blog-card-bg)',
          border: '1px solid var(--blog-card-border)',
          color: 'var(--blog-text-muted)',
        }}
      >
        Je suis prêt(e) à continuer
      </button>
    </div>
  )
}
