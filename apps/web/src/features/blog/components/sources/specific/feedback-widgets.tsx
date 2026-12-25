import React, { useState } from 'react'
import { Frown, Heart, Meh, Smile } from 'lucide-react'

export const ReactionButton: React.FC = () => {
  const [count, setCount] = useState(142)
  const [active, setActive] = useState(false)

  const handleClick = () => {
    setCount(c => (active ? c - 1 : c + 1))
    setActive(!active)
  }

  return (
    <button
      onClick={handleClick}
      className="group flex items-center gap-2 rounded-full px-6 py-3 shadow-sm transition-all duration-300"
      style={
        active
          ? {
              backgroundColor: 'var(--blog-salmon-bg)',
              border: '1px solid var(--blog-salmon-border)',
              color: 'var(--blog-salmon-ink)',
            }
          : {
              backgroundColor: 'var(--blog-card-bg)',
              border: '1px solid var(--blog-card-border)',
              color: 'var(--blog-text-muted)',
            }
      }
    >
      <Heart
        className={`h-5 w-5 transition-transform duration-300 ${active ? 'scale-110 fill-current' : 'group-hover:scale-110'}`}
      />
      <span className="font-semibold">{count}</span>
    </button>
  )
}

export const SentimentPoll: React.FC = () => {
  const [selected, setSelected] = useState<string | null>(null)

  const options = [
    { id: 'happy', icon: <Smile />, label: 'Inspiré(e)' },
    { id: 'neutral', icon: <Meh />, label: 'Intéressé(e)' },
    { id: 'sad', icon: <Frown />, label: 'Sceptique' },
  ]

  return (
    <div
      className="my-8 rounded-2xl p-6"
      style={{
        backgroundColor: 'var(--blog-card-bg)',
        border: '1px solid var(--blog-card-border)',
      }}
    >
      <h5 className="mb-4 text-center font-bold" style={{ color: 'var(--blog-text)' }}>
        Un avis rapide ?
      </h5>
      <div className="flex justify-center gap-4">
        {options.map(opt => (
          <button
            key={opt.id}
            onClick={() => setSelected(opt.id)}
            className="flex w-24 flex-col items-center gap-2 rounded-xl p-4 transition-all duration-300"
            style={
              selected === opt.id
                ? {
                    backgroundColor: 'var(--blog-sky-bg)',
                    color: 'var(--blog-sky-ink)',
                    transform: 'scale(1.05)',
                  }
                : {
                    backgroundColor: 'var(--blog-card-bg-subtle)',
                    color: 'var(--blog-text-light)',
                  }
            }
          >
            {opt.icon}
            <span className="text-xs font-medium">{opt.label}</span>
          </button>
        ))}
      </div>
      {selected && (
        <p
          className="animate-fade-in mt-4 text-center text-xs"
          style={{ color: 'var(--blog-sky-ink)' }}
        >
          Merci pour votre retour !
        </p>
      )}
    </div>
  )
}
