import React from 'react'
import { Sparkles, Star } from 'lucide-react'
import { toJpegFallback } from '@/features/blog/lib/image-fallback'
type ArticleTone = 'salmon' | 'sky' | 'neutral'

const applyImageFallback = (event: React.SyntheticEvent<HTMLImageElement>, fallback: string | null) => {
  if (!fallback) return
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === '1') return
  img.dataset.fallbackApplied = '1'
  img.src = fallback
}

const getToneVars = (tone: ArticleTone = 'salmon') => {
  if (tone === 'sky') {
    return {
      accent: 'var(--blog-sky-ink)',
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
    accent: 'var(--blog-salmon-ink)',
    accentBg: 'var(--blog-salmon-bg)',
    accentBorder: 'var(--blog-salmon-border)',
  }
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
                className="m-0 text-xs font-extrabold uppercase tracking-[0.16em]"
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
      className="not-prose my-10 rounded-[1.5rem] border-l-4 p-6 text-left font-serif text-[clamp(1.05rem,1.55vw,1.25rem)] italic leading-relaxed shadow-sm md:p-7"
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
          className="text-sm font-bold uppercase tracking-wider"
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
    <figure className="article-table not-prose my-10 overflow-hidden rounded-[1.5rem] shadow-sm" style={{ border: '1px solid var(--blog-card-border)' }}>
      {caption && <figcaption className="sr-only">{caption}</figcaption>}
      <div className="grid gap-3 p-3 md:hidden" style={{ backgroundColor: 'var(--blog-card-bg)' }}>
        {rows.map((row, rowIndex) => (
          <article
            key={rowIndex}
            className="rounded-[1.1rem] p-4"
            style={{
              backgroundColor: 'var(--blog-card-bg-subtle)',
              border: '1px solid var(--blog-card-border)',
            }}
          >
            <dl className="m-0 grid gap-3">
              {columns.map((column, columnIndex) => {
                const toneVars = column.tone ? getToneVars(column.tone) : null

                return (
                  <div key={column.key} className="grid gap-1">
                    <dt
                      className="text-xs font-extrabold uppercase tracking-[0.11em]"
                      style={{ color: toneVars?.accent ?? 'var(--blog-text-light)' }}
                    >
                      {column.label}
                    </dt>
                    <dd
                      className={`m-0 text-sm leading-6 ${columnIndex === 0 ? 'font-semibold' : ''}`}
                      style={{ color: columnIndex === 0 ? 'var(--blog-text)' : 'var(--blog-text-muted)' }}
                    >
                      {row[column.key]}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block" style={{ backgroundColor: 'var(--blog-card-bg)' }}>
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr style={{ backgroundColor: 'var(--blog-card-bg-subtle)' }}>
              {columns.map(column => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-sm font-extrabold uppercase tracking-[0.11em]"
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

export const ArticleKeyPoints: React.FC<{ points: string[]; title?: string }> = ({
  points,
  title = "L'essentiel à retenir",
}) => {
  return (
    <aside
      className="not-prose my-10 rounded-[1.75rem] p-6 md:p-7"
      style={{
        backgroundColor: 'var(--blog-card-bg)',
        border: '1px solid var(--blog-sky-border)',
        boxShadow: '0 18px 54px -40px rgba(45,35,55,0.36)',
      }}
    >
      <h3
        className="mb-5 font-serif text-[clamp(1.2rem,1.8vw,1.45rem)] font-bold leading-tight"
        style={{ color: 'var(--blog-text)' }}
      >
        {title}
      </h3>
      <ul className="m-0 grid list-none gap-3 p-0">
        {points.map((point, i) => (
          <li
            key={i}
            className="grid grid-cols-[1.15rem_minmax(0,1fr)] gap-3 !pl-0 before:!hidden before:!content-none"
          >
            <Star
              size={14}
              className="mt-1 fill-current"
              style={{ color: 'var(--blog-sky-ink)' }}
              aria-hidden="true"
            />
            <span className="text-sm leading-6" style={{ color: 'var(--blog-text-muted)' }}>
              {point}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export const ArticleRelatedPosts: React.FC<{
  title?: string
  posts: { title: string; category: string; image: string; href: string }[]
}> = ({ title = 'À lire aussi', posts }) => {
  if (posts.length === 0) return null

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
                onError={event => applyImageFallback(event, toJpegFallback(post.image))}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                loading="lazy"
              />
            </div>
            <span
              className="inline-flex w-fit rounded-full px-2 py-0.5 text-[0.5rem] font-extrabold uppercase tracking-[0.08em]"
              style={{
                backgroundColor: 'var(--blog-sky-bg)',
                border: '1px solid var(--blog-sky-border)',
                color: 'var(--blog-sky-ink)',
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

export const ArticleVerticalStepper: React.FC<{ steps: { title: string; desc: string }[] }> = ({
  steps,
}) => {
  return (
    <div className="not-prose relative my-10 space-y-6">
      <div
        className="absolute bottom-5 left-5 top-5 w-px"
        style={{ backgroundColor: 'var(--blog-card-border)' }}
        aria-hidden="true"
      />
      {steps.map((step, i) => (
        <div key={i} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4">
          <div
            className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold"
            style={{
              backgroundColor: 'var(--blog-card-bg)',
              border: '2px solid var(--blog-salmon-border)',
              color: 'var(--blog-salmon-ink)',
              boxShadow: '0 0 0 5px var(--blog-bg)',
            }}
          >
            {i + 1}
          </div>
          <div className="pt-1">
            <h4 className="m-0 mb-2 font-serif text-[clamp(1.18rem,1.8vw,1.45rem)] leading-tight" style={{ color: 'var(--blog-text)' }}>
              {step.title}
            </h4>
            <p className="m-0 text-sm leading-6 md:text-base md:leading-7" style={{ color: 'var(--blog-text-muted)' }}>
              {step.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

export const ArticleDefinition: React.FC<{
  term: string
  definition?: string
  children?: React.ReactNode
}> = ({ term, definition, children }) => {
  return (
    <aside
      className="not-prose relative my-6 overflow-hidden rounded-2xl p-6 shadow-sm backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in oklch, var(--blog-card-bg) 70%, transparent)',
        border: '1px solid var(--blog-card-border)',
      }}
    >
      <div
        className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: 'var(--blog-salmon)' }}
        aria-hidden="true"
      />
      <h4
        className="relative z-10 mb-2 font-serif text-lg font-bold"
        style={{ color: 'var(--blog-text)' }}
      >
        {term}
      </h4>
      <div
        className="relative z-10 text-sm leading-relaxed [&>*:last-child]:mb-0 [&>*:first-child]:mt-0"
        style={{ color: 'var(--blog-text-muted)' }}
      >
        {children ?? <p className="m-0">{definition}</p>}
      </div>
    </aside>
  )
}
