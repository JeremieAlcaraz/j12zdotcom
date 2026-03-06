import { useState } from 'react'

const quotes = [
  'La simplicité est la sophistication suprême.',
  'Respire. Tu es exactement là où tu dois être.',
  'Ce que tu fais avec lenteur, tu le fais avec soin.',
  'Chaque ligne de code est une pensée posée.',
  'Le repos fait partie du travail.',
]

export default function ZenCheckpoint() {
  const [revealed, setRevealed] = useState(false)
  const quote = quotes[Math.floor(Math.random() * quotes.length)]

  return (
    <div
      style={{
        borderRadius: '1rem',
        border: '1px solid color-mix(in oklch, var(--color-accent) 40%, transparent)',
        backgroundColor: 'color-mix(in oklch, var(--color-accent) 20%, transparent)',
        padding: '1.5rem',
        textAlign: 'center',
        margin: '2rem 0',
      }}
    >
      {!revealed ? (
        <>
          <p style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--color-base-content)' }}>
            ☕ Pause — prends un moment avant de continuer.
          </p>
          <button
            onClick={() => setRevealed(true)}
            style={{
              borderRadius: '9999px',
              border: '1px solid var(--color-base-300)',
              background: 'transparent',
              padding: '0.375rem 1rem',
              fontSize: '0.8rem',
              cursor: 'pointer',
              color: 'var(--color-base-content)',
              transition: 'opacity 150ms ease',
            }}
          >
            Révéler une pensée zen
          </button>
        </>
      ) : (
        <p
          style={{
            fontFamily: 'var(--font-family-serif)',
            fontStyle: 'italic',
            fontSize: '1.1rem',
            color: 'var(--color-base-content)',
            animation: 'fadeIn 400ms ease',
          }}
        >
          "{quote}"
        </p>
      )}
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  )
}
