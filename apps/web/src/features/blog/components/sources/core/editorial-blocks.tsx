import React, { useState } from 'react'
import { ArrowRight, Check, Sparkles, Star } from 'lucide-react'
import type { TableRow } from '../../types'

type ArticleTone = 'salmon' | 'sky' | 'neutral'

const getToneVars = (tone: ArticleTone = 'salmon') => {
  if (tone === 'sky') {
    return {
      accent: 'var(--blog-sky)',
      accentBg: 'var(--blog-sky-bg)',
      accentBorder: 'var(--blog-sky-border)',
    }
  }

  if (tone === 'neutral') {
    return {
      accent: 'var(--blog-text-muted)',
      accentBg: 'var(--blog-card-bg-subtle)',
      accentBorder: 'var(--blog-card-border)',
    }
  }

  return {
    accent: 'var(--blog-salmon)',
    accentBg: 'var(--blog-salmon-bg)',
    accentBorder: 'var(--blog-salmon-border)',
  }
}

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

export const ArticleCallout: React.FC<{
  title?: string
  eyebrow?: string
  tone?: ArticleTone
  icon?: React.ReactNode
  children: React.ReactNode
}> = ({ title, eyebrow, tone = 'salmon', icon = '✦', children }) => {
  const toneVars = getToneVars(tone)

  return (
    <aside
      className="not-prose my-10 overflow-hidden rounded-[1.75rem] p-6 shadow-[0_18px_54px_-38px_rgba(45,35,55,0.38)] md:p-7"
      style={{
        backgroundColor: 'var(--blog-card-bg)',
        border: `1px solid ${toneVars.accentBorder}`,
      }}
    >
      {(eyebrow || title) && (
        <div className="mb-4 flex items-center gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-base"
            style={{ backgroundColor: toneVars.accentBg, color: toneVars.accent }}
            aria-hidden="true"
          >
            {icon}
          </span>
          <div>
            {eyebrow && (
              <p
                className="m-0 text-[0.66rem] font-extrabold uppercase tracking-[0.16em]"
                style={{ color: toneVars.accent }}
              >
                {eyebrow}
              </p>
            )}
            {title && (
              <h3 className="m-0 font-serif text-[1.15rem] leading-tight" style={{ color: 'var(--blog-text)' }}>
                {title}
              </h3>
            )}
          </div>
        </div>
      )}
      <div
        className="font-serif text-[clamp(1.12rem,1.65vw,1.38rem)] leading-[1.58] [&>*:last-child]:mb-0 [&>*:first-child]:mt-0"
        style={{ color: 'var(--blog-text)' }}
      >
        {children}
      </div>
    </aside>
  )
}

export const ArticleQuote: React.FC<{
  by?: string
  label?: string
  avatarSrc?: string
  children: React.ReactNode
}> = ({ by, label = 'Note du jour', avatarSrc = 'https://picsum.photos/100/100?grayscale', children }) => {
  return (
    <figure
      className="not-prose my-10 rounded-xl border-l-4 p-8 text-left font-serif text-lg italic leading-relaxed shadow-sm"
      style={{
        backgroundColor: 'var(--blog-card-bg-subtle)',
        borderColor: 'var(--blog-salmon-border)',
        color: 'var(--blog-text)',
      }}
    >
      <div className="m-0 border-0 bg-transparent p-0 [&_p]:m-0 [&_p]:inline">
        <span aria-hidden="true">&quot;</span>
        {children}
        <span aria-hidden="true">&quot;</span>
      </div>
      <figcaption className="mt-4 flex items-center gap-3 not-italic">
        <div className="h-8 w-8 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--blog-card-border)' }}>
          <img src={avatarSrc} alt="" className="h-full w-full object-cover" />
        </div>
        <span
          className="text-xs font-bold uppercase tracking-wider"
          style={{ color: 'var(--blog-text-light)' }}
        >
          {by ?? label}
        </span>
      </figcaption>
    </figure>
  )
}

export const ArticleNextStep: React.FC<{
  title: string
  href?: string
  label?: string
  eyebrow?: string
  children?: React.ReactNode
}> = ({ title, href, label = 'Continuer la lecture', eyebrow = 'Prochain pas simple', children }) => {
  return (
    <aside
      className="not-prose my-14 overflow-hidden rounded-[2rem] p-7 shadow-[0_22px_70px_-48px_rgba(45,35,55,0.46)] md:p-9"
      style={{
        backgroundColor: 'var(--blog-card-bg)',
        border: '1px solid var(--blog-salmon-border)',
      }}
    >
      <p
        className="mb-3 w-fit rounded-full px-3 py-1 text-[0.64rem] font-extrabold uppercase tracking-[0.16em]"
        style={{ backgroundColor: 'var(--blog-salmon-bg)', color: 'var(--blog-salmon)' }}
      >
        {eyebrow}
      </p>
      <h2 className="m-0 font-serif text-[clamp(1.55rem,2.6vw,2.2rem)] leading-[1.12]" style={{ color: 'var(--blog-text)' }}>
        {title}
      </h2>
      {children && (
        <div className="mt-4 max-w-xl text-base leading-7 md:text-lg" style={{ color: 'var(--blog-text-muted)' }}>
          {children}
        </div>
      )}
      {href && (
        <a
          href={href}
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold no-underline transition-transform hover:translate-x-0.5"
          style={{ color: 'var(--blog-salmon)' }}
        >
          {label}
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      )}
    </aside>
  )
}

export const ArticleGrid: React.FC<{
  items: { title: string; desc: string }[]
  tone?: ArticleTone
}> = ({ items, tone = 'salmon' }) => {
  const toneVars = getToneVars(tone)

  return (
    <div className="not-prose my-10 grid gap-3 sm:grid-cols-2">
      {items.map((item, index) => (
        <article
          key={`${item.title}-${index}`}
          className="rounded-[1.5rem] p-5"
          style={{
            backgroundColor: 'var(--blog-card-bg-subtle)',
            border: '1px solid var(--blog-card-border)',
          }}
        >
          <Sparkles size={18} className="mb-3" style={{ color: toneVars.accent }} aria-hidden="true" />
          <h3 className="m-0 mb-2 font-serif text-lg leading-tight" style={{ color: 'var(--blog-text)' }}>
            {item.title}
          </h3>
          <p className="m-0 text-sm leading-6" style={{ color: 'var(--blog-text-muted)' }}>
            {item.desc}
          </p>
        </article>
      ))}
    </div>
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
    <div className="not-prose relative my-10 space-y-8">
      <div
        className="absolute bottom-6 left-6 top-6 w-px"
        style={{ backgroundColor: 'var(--blog-card-border)' }}
        aria-hidden="true"
      />
      {steps.map((step, i) => (
        <div key={i} className="relative grid grid-cols-[3rem_minmax(0,1fr)] gap-5">
          <div
            className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full text-base font-bold"
            style={{
              backgroundColor: 'var(--blog-card-bg)',
              border: '2px solid var(--blog-salmon-border)',
              color: 'var(--blog-salmon)',
              boxShadow: '0 0 0 6px var(--blog-bg)',
            }}
          >
            {i + 1}
          </div>
          <div className="pt-1">
            <h4 className="m-0 mb-2 font-serif text-[clamp(1.3rem,2vw,1.65rem)] leading-tight" style={{ color: 'var(--blog-text)' }}>
              {step.title}
            </h4>
            <p className="m-0 text-base leading-7" style={{ color: 'var(--blog-text-muted)' }}>
              {step.desc}
            </p>
          </div>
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
