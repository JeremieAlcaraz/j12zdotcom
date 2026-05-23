import React, { useState, useEffect } from 'react'
import { Clock, Calendar, ArrowRight, Heart, Loader2 } from 'lucide-react'

const CARDS_PER_PAGE = 4
import { dispatchCatMessage, clearCatMessage } from '@features/shop/lib/catBus'
import { toJpegFallback } from '@features/blog/lib/image-fallback'

const CAT_MESSAGES = [
  "Un bel article à découvrir ✨",
  "Celui-là est particulièrement doux...",
  "J'adore cet essai !",
  "Une lecture parfaite pour ce soir 🌙",
  "Psst... tu vas adorer ça",
  "Très inspirant, celui-ci 📖",
  "Un de mes préférés !",
  "Prends le temps de le lire 🍵",
]

const pickCatMessage = (seed: string) =>
  CAT_MESSAGES[seed.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) % CAT_MESSAGES.length, 0)]

const applyImageFallback = (event: React.SyntheticEvent<HTMLImageElement>, fallback: string | null) => {
  if (!fallback) return
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === '1') return
  img.dataset.fallbackApplied = '1'
  img.src = fallback
}

export type ArticleItem = {
  id: string
  title: string
  desc: string
  img: string
  date: string
  time: string
  category: string
  href: string
}

const BlobBackground = () => {
  const [blendMode, setBlendMode] = React.useState<string>('multiply')
  React.useEffect(() => {
    const update = () => {
      const theme = document.documentElement.getAttribute('data-theme')
      setBlendMode(theme === 'night' ? 'screen' : 'multiply')
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
      <div
        className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-skysoft-200/30 blur-[100px]"
        style={{ mixBlendMode: blendMode as React.CSSProperties['mixBlendMode'], animation: 'dc-blob 15s infinite alternate ease-in-out' }}
      />
      <div
        className="absolute top-[20%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-salmon-200/25 blur-[100px]"
        style={{ mixBlendMode: blendMode as React.CSSProperties['mixBlendMode'], animation: 'dc-blob 15s infinite alternate ease-in-out', animationDelay: '2s' }}
      />
      <div
        className="absolute bottom-[-20%] left-[20%] w-[60vw] h-[60vw] rounded-full bg-amber-100/30 blur-[120px]"
        style={{ mixBlendMode: blendMode as React.CSSProperties['mixBlendMode'], animation: 'dc-blob 15s infinite alternate ease-in-out', animationDelay: '4s' }}
      />
    </div>
  )
}

export const BlogListingClient: React.FC<{ articles: ArticleItem[] }> = ({ articles }) => {
  const [activeFilter, setActiveFilter] = useState('Tous')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const [visibleCount, setVisibleCount] = useState(CARDS_PER_PAGE)

  const categories = ['Tous', ...Array.from(new Set(articles.map(a => a.category)))]

  const featured = articles[0]
  const allFiltered = activeFilter === 'Tous'
    ? articles.slice(1)
    : articles.filter(a => a.category === activeFilter)
  const filteredArticles = allFiltered.slice(0, visibleCount)
  const hasMore = visibleCount < allFiltered.length

  const handleFilter = (cat: string) => {
    setActiveFilter(cat)
    setVisibleCount(CARDS_PER_PAGE)
  }

  const loadMore = () => {
    setVisibleCount(prev => prev + CARDS_PER_PAGE)
    dispatchCatMessage('On ouvre encore quelques douceurs 🌸', 2500)
  }

  return (
    <div className="relative min-h-screen pb-40">
      <BlobBackground />

      <style>{`
        @keyframes dc-blob {
          0%   { transform: translate(0,0) scale(1); }
          33%  { transform: translate(30px,-50px) scale(1.1); }
          66%  { transform: translate(-20px,20px) scale(0.9); }
          100% { transform: translate(0,0) scale(1); }
        }
        .dc-scrollbar-hide::-webkit-scrollbar { display: none; }
        .dc-scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes dc-fade-up {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .dc-fade-up {
          animation: dc-fade-up 0.6s ease backwards;
        }
      `}</style>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="pt-16 pb-20 px-8 md:px-16 max-w-5xl mx-auto flex flex-col items-center text-center dc-fade-up">
        <div className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold shadow-sm backdrop-blur-md" style={{ backgroundColor: 'color-mix(in oklch, var(--blog-card-bg) 70%, transparent)', border: '1px solid var(--blog-card-border)', color: 'var(--blog-text)' }}>
          <Heart size={13} style={{ color: 'var(--blog-salmon)' }} />
          <span>Pensé avec douceur</span>
        </div>

        <h1 className="font-serif text-6xl md:text-8xl text-slate-800 tracking-tight leading-[1.05] mb-8">
          L'art de la <br />
          <span className="italic font-light text-slate-400">lenteur numérique</span>
        </h1>

        <p className="text-lg text-slate-500 max-w-xl font-light leading-relaxed">
          Un blog pour t’aider à mieux t’organiser sans te durcir — entre productivité douce, systèmes simples et automatisations utiles.
        </p>
      </section>

      {/* ── Article vedette ───────────────────────────────── */}
      {activeFilter === 'Tous' && featured && (
        <section className="max-w-7xl mx-auto px-8 md:px-16 xl:px-24 mb-28 dc-fade-up" style={{ animationDelay: '100ms' }}>
          <a
            href={featured.href}
            className="group blog-listing-card flex flex-col lg:flex-row gap-12 lg:gap-20 items-center"
            style={{ textDecoration: 'none', color: 'inherit' }}
            data-hoverable="true"
            onMouseEnter={() => dispatchCatMessage(pickCatMessage(featured.id), 4000)}
            onMouseLeave={() => clearCatMessage()}
          >
            {/* Texte */}
            <div className="flex-1 order-2 lg:order-1 space-y-7">
              <div className="flex items-center gap-4 text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--blog-sky)' }}>
                <span>À la une</span>
                <span className="w-8 h-px inline-block" style={{ backgroundColor: 'var(--blog-sky-border)' }} />
                <span style={{ color: 'var(--blog-text-light)' }}>{featured.category}</span>
              </div>
              <h2 className="blog-listing-title font-serif text-4xl md:text-5xl leading-tight transition-colors duration-500" style={{ color: 'var(--blog-text)' }}>
                {featured.title}
              </h2>
              <p className="text-xl font-serif leading-relaxed" style={{ color: 'var(--blog-text-muted)' }}>
                {featured.desc}
              </p>
              <div className="flex items-center gap-6 text-sm" style={{ color: 'var(--blog-text-light)' }}>
                <span className="flex items-center gap-2"><Calendar size={15} /> {featured.date}</span>
                <span className="flex items-center gap-2"><Clock size={15} /> {featured.time}</span>
              </div>
              <div className="flex items-center gap-2 font-bold pt-2 transition-colors" style={{ color: 'var(--blog-text)' }}>
                Lire l'essai
                <ArrowRight size={17} className="blog-listing-arrow" />
              </div>
            </div>

            {/* Image */}
            <div className="flex-1 order-1 lg:order-2 w-full">
              <div className="relative aspect-[4/3] lg:aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-skysoft-100/40">
                <img
                  src={featured.img}
                  alt={featured.title}
                  onError={event => applyImageFallback(event, toJpegFallback(featured.img))}
                  className="w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/8 transition-colors duration-700" />
              </div>
            </div>
          </a>
        </section>
      )}

      {/* ── Barre de filtre sticky glassmorphique ─────────── */}
      <div
        className={`sticky top-24 z-30 flex justify-center mb-16 px-6 transition-all duration-500 ${
          scrolled ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-1'
        }`}
      >
        <div className="backdrop-blur-xl p-1.5 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.06)] flex gap-1 overflow-x-auto max-w-full dc-scrollbar-hide" style={{ backgroundColor: 'color-mix(in oklch, var(--blog-card-bg) 80%, transparent)', border: '1px solid var(--blog-card-border)' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleFilter(cat)}
              className="min-h-11 rounded-full px-5 py-2 text-sm font-semibold whitespace-nowrap transition-all duration-300"
              style={activeFilter === cat
                ? { backgroundColor: 'var(--blog-text)', color: 'var(--blog-card-bg)' }
                : { color: 'var(--blog-text-muted)' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ── Grille décalée ───────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6">
        {filteredArticles.length === 0 ? (
          <div className="text-center py-32 text-slate-400 font-serif italic text-xl">
            Aucun article dans cette catégorie pour l'instant.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-20">
            {filteredArticles.map((article, i) => (
              <a
                key={article.id}
                href={article.href}
                className={`blog-listing-card group flex flex-col gap-5 dc-fade-up ${i % 2 === 1 ? 'md:mt-28' : ''}`}
                style={{ textDecoration: 'none', color: 'inherit', animationDelay: `${(i % 4) * 80}ms` }}
                data-hoverable="true"
                onMouseEnter={() => dispatchCatMessage(pickCatMessage(article.id), 4000)}
                onMouseLeave={() => clearCatMessage()}
              >
                {/* Image portrait */}
                <div className="relative overflow-hidden rounded-[2rem] aspect-[4/5] shadow-sm" style={{ backgroundColor: 'var(--blog-card-bg-subtle)' }}>
                  <img
                    src={article.img}
                    alt={article.title}
                    loading="lazy"
                    onError={event => applyImageFallback(event, toJpegFallback(article.img))}
                    className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/4 transition-colors duration-500" />
                  <div className="absolute top-5 left-5">
                    <span className="rounded-full px-3.5 py-1.5 text-xs font-bold tracking-widest uppercase shadow-sm backdrop-blur-md" style={{ backgroundColor: 'color-mix(in oklch, var(--blog-card-bg) 92%, transparent)', color: 'var(--blog-text)' }}>
                      {article.category}
                    </span>
                  </div>
                </div>

                {/* Texte */}
                <div className="px-1">
                  <div className="mb-2.5 flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--blog-text-muted)' }}>
                    <span>{article.date}</span>
                    <span className="w-1 h-1 rounded-full inline-block" style={{ backgroundColor: 'var(--blog-card-border)' }} />
                    <span>{article.time}</span>
                  </div>
                  <div className="flex items-end justify-between gap-2 mb-2">
                    <h3 className="blog-listing-title font-serif text-2xl leading-snug transition-colors duration-300" style={{ color: 'var(--blog-text)' }}>
                      {article.title}
                    </h3>
                    <div className="blog-listing-arrow mb-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--blog-salmon-bg)' }}>
                      <ArrowRight size={15} style={{ color: 'var(--blog-salmon)' }} />
                    </div>
                  </div>
                  <p className="text-sm font-light leading-relaxed line-clamp-2" style={{ color: 'var(--blog-text-muted)' }}>
                    {article.desc}
                  </p>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* ── Plus de douceurs ─────────────────────────────── */}
      <div className="mt-20 flex justify-center">
        {hasMore ? (
          <button
            onClick={loadMore}
            data-hoverable="true"
            className="group relative flex items-center gap-3 rounded-full px-8 py-4 text-sm font-medium shadow-sm backdrop-blur-sm transition-all duration-300 active:scale-95 hover:shadow-md"
            style={{
              backgroundColor: 'color-mix(in oklch, var(--blog-card-bg) 85%, transparent)',
              border: '1px solid var(--blog-card-border)',
              color: 'var(--blog-text-muted)',
            }}
          >
            <span>Plus de douceurs</span>
            <Loader2
              size={15}
              className="opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:animate-spin"
              style={{ color: 'var(--blog-salmon)' }}
            />
          </button>
        ) : (
          <p className="text-sm italic" style={{ color: 'var(--blog-text-light)' }}>
            Tu as tout découvert 🫶
          </p>
        )}
      </div>

      {/* ── Footer doux ─────────────────────────────────── */}
      <footer className="mt-16 pb-8 text-center text-sm font-semibold tracking-widest uppercase" style={{ color: 'var(--blog-text-muted)' }}>
        Fait avec soin · <span style={{ color: 'var(--blog-salmon)' }}>Jérémie Alcaraz</span>
      </footer>
    </div>
  )
}

export default BlogListingClient
