import React, { useState } from 'react'

export const AuthorBio: React.FC = () => {
  return (
    <div
      className="mt-8 flex items-center gap-4 rounded-2xl p-4"
      style={{
        backgroundColor: 'var(--blog-card-bg-subtle)',
        border: '1px solid var(--blog-card-border)',
      }}
    >
      <img
        src="https://picsum.photos/100/100?grayscale"
        alt="Author"
        className="h-14 w-14 rounded-full border-2 shadow-sm"
        style={{ borderColor: 'var(--blog-card-bg)' }}
      />
      <div>
        <p
          className="mb-1 text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--blog-text-light)' }}
        >
          Écrit par
        </p>
        <h4 className="font-serif font-bold" style={{ color: 'var(--blog-text)' }}>
          Léa Doucet
        </h4>
        <p className="text-xs" style={{ color: 'var(--blog-text-muted)' }}>
          Designer UX & Passionnée de thé vert.
        </p>
      </div>
    </div>
  )
}

export const BeforeAfterSlider: React.FC<{ beforeImg: string; afterImg: string }> = ({
  beforeImg,
  afterImg,
}) => {
  const [sliderValue, setSliderValue] = useState(50)

  return (
    <div className="relative my-12 aspect-video w-full cursor-ew-resize select-none overflow-hidden rounded-3xl shadow-lg">
      <div className="absolute inset-0">
        <img src={afterImg} alt="After" className="h-full w-full object-cover" />
        <div className="bg-skysoft-500/80 absolute right-4 top-4 rounded px-2 py-1 text-xs text-white backdrop-blur-sm">
          Après
        </div>
      </div>
      <div
        className="absolute inset-0 overflow-hidden border-r-2 border-white"
        style={{ width: `${sliderValue}%` }}
      >
        <img
          src={beforeImg}
          alt="Before"
          className="h-full w-full object-cover"
          style={{ width: '100vw', maxWidth: 'none' }}
        />
        <div className="absolute left-4 top-4 rounded bg-slate-800/80 px-2 py-1 text-xs text-white backdrop-blur-sm">
          Avant
        </div>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={sliderValue}
        onChange={e => setSliderValue(Number(e.target.value))}
        className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${sliderValue}%` }}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-400 shadow-lg">
          <div className="flex gap-0.5">
            <div className="h-3 w-0.5 bg-current" />
            <div className="h-3 w-0.5 bg-current" />
          </div>
        </div>
      </div>
    </div>
  )
}

