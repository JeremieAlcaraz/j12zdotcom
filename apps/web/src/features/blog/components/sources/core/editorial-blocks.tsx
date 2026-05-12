import React, { useState } from 'react'
import { Check, Star } from 'lucide-react'
import type { TableRow } from '../../types'

const CategoryBadge: React.FC<{ children: React.ReactNode; color?: 'salmon' | 'sky' }> = ({
  children,
  color = 'salmon',
}) => {
  const style =
    color === 'salmon'
      ? {
          backgroundColor: 'var(--blog-salmon-bg)',
          color: 'var(--blog-salmon)',
          border: '1px solid var(--blog-salmon-border)',
        }
      : {
          backgroundColor: 'var(--blog-sky-bg)',
          color: 'var(--blog-sky)',
          border: '1px solid var(--blog-sky-border)',
        }

  return (
    <span
      style={style}
      className="mx-1 inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide transition-transform hover:scale-105"
    >
      {children}
    </span>
  )
}

export const ComparisonTable: React.FC<{ rows: TableRow[] }> = ({ rows }) => {
  return (
    <div className="my-8 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="bg-cream-100 text-xs uppercase tracking-wider text-slate-500">
            <th className="p-4 font-bold">Critère</th>
            <th className="p-4 font-bold text-slate-400">Avant</th>
            <th className="text-salmon-400 p-4 font-bold">Maintenant (La méthode douce)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-cream-50 border-t border-slate-50 transition-colors">
              <td className="p-4 text-sm font-semibold text-slate-700">{row.feature}</td>
              <td className="p-4 text-sm text-slate-400">{row.oldWay}</td>
              <td className="bg-salmon-100/20 p-4 text-sm font-medium text-slate-600">
                {row.newWay}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const KeyTakeawayList: React.FC<{ points: string[] }> = ({ points }) => {
  return (
    <div className="my-8 rounded-3xl p-8" style={{ backgroundColor: 'var(--blog-sky-bg)' }}>
      <h3
        className="mb-6 flex items-center gap-2 font-serif text-xl font-bold"
        style={{ color: 'var(--blog-text)' }}
      >
        <Star size={24} className="fill-current" style={{ color: 'var(--blog-sky)' }} />
        L'essentiel à retenir
      </h3>
      <ul className="space-y-4">
        {points.map((point, i) => (
          <li key={i} className="flex items-start gap-3">
            <div
              className="mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--blog-card-bg)',
                border: '1px solid var(--blog-sky-border)',
              }}
            >
              <Check size={12} style={{ color: 'var(--blog-sky)' }} />
            </div>
            <span className="text-sm leading-relaxed" style={{ color: 'var(--blog-text-muted)' }}>
              {point}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export const RelatedPostCard: React.FC<{ title: string; category: string; image: string }> = ({
  title,
  category,
  image,
}) => {
  return (
    <div className="group cursor-pointer">
      <div className="mb-3 aspect-[4/3] overflow-hidden rounded-2xl">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <CategoryBadge color="sky">{category}</CategoryBadge>
      <h4 className="group-hover:text-salmon-400 mt-2 font-serif font-bold text-slate-700 transition-colors">
        {title}
      </h4>
    </div>
  )
}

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

export const VerticalStepper: React.FC<{ steps: { title: string; desc: string }[] }> = ({
  steps,
}) => {
  return (
    <div className="my-10 border-l-2 pl-4" style={{ borderColor: 'var(--blog-card-border)' }}>
      {steps.map((step, i) => (
        <div key={i} className="relative pb-8 pl-8 last:pb-0">
          <div
            className="absolute -left-[21px] top-0 z-10 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold"
            style={{
              backgroundColor: 'var(--blog-card-bg-subtle)',
              border: '2px solid var(--blog-salmon-border)',
              color: 'var(--blog-salmon)',
            }}
          >
            {i + 1}
          </div>
          <h4 className="mb-2 text-lg font-bold" style={{ color: 'var(--blog-text)' }}>
            {step.title}
          </h4>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--blog-text-muted)' }}>
            {step.desc}
          </p>
        </div>
      ))}
    </div>
  )
}

export const GlassCard: React.FC<{ word: string; def: string }> = ({ word, def }) => {
  return (
    <div
      className="relative my-6 overflow-hidden rounded-2xl p-6 shadow-sm backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in oklch, var(--blog-card-bg) 70%, transparent)',
        border: '1px solid var(--blog-card-border)',
      }}
    >
      <div
        className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: 'var(--blog-salmon)' }}
      />
      <h4
        className="relative z-10 mb-2 font-serif text-lg font-bold"
        style={{ color: 'var(--blog-text)' }}
      >
        {word}
      </h4>
      <p
        className="relative z-10 text-sm leading-relaxed"
        style={{ color: 'var(--blog-text-muted)' }}
      >
        {def}
      </p>
    </div>
  )
}
