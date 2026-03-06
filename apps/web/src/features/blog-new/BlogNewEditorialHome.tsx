import React, { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Calendar, Clock, Heart, Sparkles } from 'lucide-react'

export type BlogNewEditorialArticle = {
  slug: string
  title: string
  desc: string
  img: string
  date: string
  time: string
  category: string
}

type Props = {
  articles: BlogNewEditorialArticle[]
}

const navigateTo = (slug: string) => {
  window.location.href = `/blog-new/${slug}`
}

const AmbientBackground = () => (
  <div className="pointer-events-none fixed inset-0 z-[-1] overflow-hidden bg-[#FBFAF8]">
    <div className="animate-blob absolute top-[-12%] left-[-12%] h-[56vw] w-[56vw] rounded-full bg-skysoft-200/35 blur-[110px]" />
    <div className="animate-blob animation-delay-2000 absolute top-[20%] right-[-10%] h-[44vw] w-[44vw] rounded-full bg-salmon-200/30 blur-[100px]" />
    <div className="animate-blob animation-delay-4000 absolute bottom-[-18%] left-[20%] h-[60vw] w-[60vw] rounded-full bg-amber-100/35 blur-[120px]" />
    <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_1px_1px,_#111_1px,_transparent_0)] [background-size:18px_18px]" />
  </div>
)

const GlobalFx = () => (
  <style>{`
    @keyframes blob {
      0% { transform: translate(0, 0) scale(1); }
      33% { transform: translate(28px, -50px) scale(1.08); }
      66% { transform: translate(-22px, 18px) scale(0.92); }
      100% { transform: translate(0, 0) scale(1); }
    }

    @keyframes grainShift {
      0% { transform: translate(0, 0); }
      10% { transform: translate(-1%, -1%); }
      20% { transform: translate(1%, 1%); }
      30% { transform: translate(-2%, 1%); }
      40% { transform: translate(2%, -1%); }
      50% { transform: translate(-1%, 2%); }
      60% { transform: translate(2%, 1%); }
      70% { transform: translate(1%, -2%); }
      80% { transform: translate(-2%, -1%); }
      90% { transform: translate(1%, 2%); }
      100% { transform: translate(0, 0); }
    }

    .animate-blob {
      animation: blob 16s infinite alternate ease-in-out;
    }

    .animation-delay-2000 { animation-delay: 2s; }
    .animation-delay-4000 { animation-delay: 4s; }

    .editorial-grain {
      position: relative;
      isolation: isolate;
    }

    .editorial-grain::after {
      content: '';
      pointer-events: none;
      position: absolute;
      inset: 0;
      z-index: 1;
      opacity: 0.08;
      background-image: radial-gradient(circle at 1px 1px, #111 1px, transparent 0);
      background-size: 16px 16px;
      mix-blend-mode: soft-light;
      animation: grainShift 9s steps(10) infinite;
    }

    .hide-scrollbar::-webkit-scrollbar { display: none; }
    .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `}</style>
)

export default function BlogNewEditorialHome({ articles }: Props) {
  const [activeFilter, setActiveFilter] = useState('Tous')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const categories = useMemo(
    () => ['Tous', ...Array.from(new Set(articles.map(a => a.category)))],
    [articles]
  )

  const featuredArticle = articles[0]

  const filteredArticles = useMemo(() => {
    if (activeFilter === 'Tous') {
      return articles.slice(1)
    }
    return articles.filter(article => article.category === activeFilter)
  }, [activeFilter, articles])

  if (!featuredArticle) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-32 text-center text-slate-500">
        Aucun article disponible.
      </div>
    )
  }

  return (
    <div className="relative min-h-screen pb-28 pt-8 animate-in fade-in duration-700">
      <GlobalFx />
      <AmbientBackground />

      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 pb-20 pt-8 text-center md:pb-24">
        <div className="mb-12 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-slate-500 shadow-sm backdrop-blur-md">
          <Heart size={14} className="text-salmon-400" />
          <span>Pensé avec douceur</span>
        </div>

        <h1 className="font-serif text-5xl leading-[1.04] tracking-tight text-slate-800 md:text-7xl lg:text-8xl">
          Journal d'un<br />
          <span className="font-light italic text-slate-400">web plus humain</span>
        </h1>

        <p className="mx-auto mt-8 max-w-3xl text-lg font-light leading-relaxed text-slate-500 md:text-xl">
          Essais éditoriaux sur le design éthique, la lenteur numérique et les interfaces qui respectent l'attention.
        </p>
      </section>

      {activeFilter === 'Tous' && (
        <section className="mx-auto mb-24 max-w-7xl px-6 md:mb-28">
          <article
            onClick={() => navigateTo(featuredArticle.slug)}
            className="group grid cursor-pointer grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16"
          >
            <div className="order-2 space-y-7 lg:order-1">
              <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-[0.22em] text-skysoft-500">
                <span>À la une</span>
                <span className="h-px w-8 bg-skysoft-200" />
                <span className="text-slate-400">{featuredArticle.category}</span>
              </div>

              <h2 className="font-serif text-4xl leading-tight text-slate-800 transition-colors duration-500 group-hover:text-skysoft-600 md:text-6xl">
                {featuredArticle.title}
              </h2>

              <p className="max-w-2xl font-serif text-xl leading-relaxed text-slate-500">
                {featuredArticle.desc}
              </p>

              <div className="flex items-center gap-5 text-sm font-medium text-slate-400">
                <span className="inline-flex items-center gap-2"><Calendar size={16} /> {featuredArticle.date}</span>
                <span className="inline-flex items-center gap-2"><Clock size={16} /> {featuredArticle.time}</span>
              </div>

              <div className="inline-flex items-center gap-2 pt-2 font-bold text-slate-800 transition-colors duration-300 group-hover:text-salmon-500">
                Lire l'essai
                <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-2" />
              </div>
            </div>

            <div className="editorial-grain order-1 w-full lg:order-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-12px_rgba(14,46,78,0.18)] md:rounded-[3.25rem] lg:aspect-[4/5]">
                <img
                  src={featuredArticle.img}
                  alt={featuredArticle.title}
                  className="h-full w-full object-cover transition-transform duration-[1700ms] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-slate-900/0 transition-colors duration-700 group-hover:bg-slate-900/10" />
              </div>
            </div>
          </article>
        </section>
      )}

      <div className={`sticky top-24 z-30 mb-14 flex justify-center px-6 transition-all duration-500 ${scrolled ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-95'}`}>
        <div className="hide-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/70 bg-white/75 p-1.5 shadow-[0_10px_28px_rgba(25,32,46,0.12)] backdrop-blur-xl">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => {
                setActiveFilter(category)
                if (scrolled) {
                  window.scrollTo({ top: Math.max(window.innerHeight * 0.75, 560), behavior: 'smooth' })
                }
              }}
              className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 ${
                activeFilter === category
                  ? 'bg-slate-800 text-white shadow-md'
                  : 'text-slate-500 hover:bg-white/60 hover:text-slate-800'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-x-14 gap-y-20 md:grid-cols-2 md:gap-y-24">
          {filteredArticles.map((article, index) => (
            <article
              key={article.slug}
              onClick={() => navigateTo(article.slug)}
              className={`group flex cursor-pointer flex-col gap-6 ${index % 2 === 1 ? 'md:mt-24' : ''}`}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-slate-100 shadow-sm">
                <img
                  src={article.img}
                  alt={article.title}
                  className="h-full w-full object-cover transition-transform duration-[1450ms] ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/5" />
                <div className="absolute left-5 top-5">
                  <span className="rounded-full border border-white/70 bg-white/90 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-700 shadow-sm backdrop-blur-md">
                    {article.category}
                  </span>
                </div>
              </div>

              <div className="px-1">
                <div className="mb-3 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                  <span>{article.date}</span>
                  <span className="h-1 w-1 rounded-full bg-slate-300" />
                  <span>{article.time}</span>
                </div>
                <h3 className="mb-2 font-serif text-3xl leading-tight text-slate-800 transition-colors duration-300 group-hover:text-skysoft-600">
                  {article.title}
                </h3>
                <p className="font-light leading-relaxed text-slate-500">{article.desc}</p>
              </div>
            </article>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <div className="py-28 text-center font-serif italic text-slate-400">
            Aucun article dans cette catégorie pour le moment.
          </div>
        )}
      </section>

      <footer className="mx-auto mt-24 flex max-w-6xl items-center justify-center px-6 pb-8 text-xs uppercase tracking-[0.14em] text-slate-400">
        <span className="inline-flex items-center gap-2">
          <Sparkles size={14} className="text-salmon-400" />
          Douceur & Code
        </span>
      </footer>
    </div>
  )
}
