import React, { useState } from 'react'
import { Check, Sparkles, Star } from 'lucide-react'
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

export type ArticleTableColumn = {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
  tone?: ArticleTone
}

export type ArticleTableRow = Record<string, React.ReactNode>

export const ArticleTable: React.FC<{
  columns: ArticleTableColumn[]
  rows: ArticleTableRow[]
  caption?: string
}> = ({ columns, rows, caption }) => {
  return (
    <figure className="not-prose my-10 overflow-hidden rounded-[1.5rem] shadow-sm" style={{ border: '1px solid var(--blog-card-border)' }}>
      <div className="overflow-x-auto" style={{ backgroundColor: 'var(--blog-card-bg)' }}>
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr style={{ backgroundColor: 'var(--blog-card-bg-subtle)' }}>
              {columns.map(column => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-xs font-extrabold uppercase tracking-[0.11em]"
                  style={{
                    color: column.tone ? getToneVars(column.tone).accent : 'var(--blog-text-light)',
                    textAlign: column.align ?? 'left',
                  }}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} style={{ borderTop: '1px solid var(--blog-card-border)' }}>
                {columns.map((column, columnIndex) => (
                  <td
                    key={column.key}
                    className={`px-4 py-4 align-top leading-relaxed ${columnIndex === 0 ? 'font-semibold' : ''}`}
                    style={{
                      backgroundColor: column.tone ? getToneVars(column.tone).accentBg : undefined,
                      color: columnIndex === 0 ? 'var(--blog-text)' : 'var(--blog-text-muted)',
                      textAlign: column.align ?? 'left',
                    }}
                  >
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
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

const DEFAULT_RELATED_POSTS = [
  {
    title: 'La productivité douce : travailler mieux sans se brûler',
    category: 'Productivité',
    image: '/covers/blog/productivite-douce-todoux-cozy.webp',
    href: '/blog/productivite-douce',
  },
  {
    title: 'Boîte à Outils Cognitive',
    category: 'Outils',
    image: 'https://picsum.photos/seed/boite-outils-cognitive/1200/800',
    href: '/blog/boite-outils-cognitive',
  },
  {
    title: "L'Esthétique de la Lenteur",
    category: 'Design',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    href: '/blog/esthetique-lenteur',
  },
]

export const ArticleRelatedPosts: React.FC<{
  title?: string
  posts?: { title: string; category: string; image: string; href: string }[]
}> = ({ title = 'À lire aussi', posts = DEFAULT_RELATED_POSTS }) => {
  return (
    <section className="not-prose my-12">
      <h2
        className="mb-4 font-serif text-[clamp(1.35rem,2vw,1.7rem)] leading-tight"
        style={{ color: 'var(--blog-text)' }}
      >
        {title}
      </h2>
      <div className="grid gap-3 md:grid-cols-3">
        {posts.slice(0, 3).map(post => (
          <a
            key={post.href}
            href={post.href}
            className="group block rounded-[1.35rem] p-3 no-underline transition duration-300 hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--blog-card-bg)',
              border: '1px solid var(--blog-card-border)',
              boxShadow: '0 14px 42px -34px rgba(45,35,55,0.38)',
            }}
          >
            <div
              className="mb-3 aspect-[16/10] overflow-hidden rounded-[1rem]"
              style={{ backgroundColor: 'var(--blog-card-bg-subtle)' }}
            >
              <img
                src={post.image}
                alt=""
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                loading="lazy"
              />
            </div>
            <span
              className="inline-flex w-fit rounded-full px-2.5 py-1 text-[0.58rem] font-extrabold uppercase tracking-[0.09em]"
              style={{
                backgroundColor: 'var(--blog-sky-bg)',
                border: '1px solid var(--blog-sky-border)',
                color: 'var(--blog-sky)',
              }}
            >
              {post.category}
            </span>
            <h3
              className="mb-0 mt-2 font-serif text-[clamp(1.02rem,1.5vw,1.15rem)] font-bold leading-[1.18] transition-colors"
              style={{ color: 'var(--blog-text)' }}
            >
              {post.title}
            </h3>
          </a>
        ))}
      </div>
    </section>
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

export const ArticleVerticalStepper: React.FC<{ steps: { title: string; desc: string }[] }> = ({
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
