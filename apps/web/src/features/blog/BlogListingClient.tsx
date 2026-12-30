import React, { useState } from 'react'
import './ui/blog-listing.css'
import { dispatchCatMessage, clearCatMessage } from '@features/shop/lib/catBus'
import { toJpegFallback } from '@features/blog/lib/image-fallback'
import type { ArticleDrawing } from './model/article-drawings'

const CARDS_PER_PAGE = 4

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
  /** Dessin de l'article : sans lui, la couverture remplit le cadre. */
  drawing?: ArticleDrawing
  date: string
  time: string
  category: string
  href: string
}

const ArticlePicture = ({ article, featured = false }: { article: ArticleItem; featured?: boolean }) => {
  const { drawing, img } = article
  const src = (featured && drawing?.featuredSrc) || drawing?.src || img

  return (
    <div className="soft-card__picture" data-tone={drawing?.tone} data-drawing={drawing ? '' : undefined}>
      <img
        src={src}
        alt=""
        loading={featured ? 'eager' : 'lazy'}
        onError={event => applyImageFallback(event, toJpegFallback(img))}
      />
    </div>
  )
}

/** Au survol, le chat donne son avis sur l'article. */
const catHandlers = (id: string) => ({
  onMouseEnter: () => dispatchCatMessage(pickCatMessage(id), 4000),
  onMouseLeave: () => clearCatMessage(),
})

export const BlogListingClient: React.FC<{ articles: ArticleItem[] }> = ({ articles }) => {
  const [activeFilter, setActiveFilter] = useState('Tous')
  const [visibleCount, setVisibleCount] = useState(CARDS_PER_PAGE)

  const categories = Array.from(new Set(articles.map(a => a.category)))
  const showsAll = activeFilter === 'Tous'
  const featured = showsAll ? articles[0] : undefined
  const filtered = showsAll ? articles.slice(1) : articles.filter(a => a.category === activeFilter)

  const handleFilter = (category: string) => {
    setActiveFilter(category)
    setVisibleCount(CARDS_PER_PAGE)
  }

  const loadMore = () => {
    setVisibleCount(prev => prev + CARDS_PER_PAGE)
    dispatchCatMessage('On ouvre encore quelques douceurs 🌸', 2500)
  }

  return (
    <div className="soft-wrap blog-listing__intro">
      <div className="blog-listing__card">
        <h1>L’art de la lenteur numérique</h1>
        <p className="soft-lead">
          Des idées pour t’organiser en douceur : des systèmes simples, et des automatisations utiles.
        </p>
        <a className="soft-link blog-listing__search" href="/search">Rechercher</a>
      </div>

      {featured && (
        <a
          href={featured.href}
          className="soft-card blog-listing__card blog-listing__featured"
          style={{ animationDelay: '100ms' }}
          data-hoverable="true"
          {...catHandlers(featured.id)}
        >
          <ArticlePicture article={featured} featured />
          <div>
            <h2>{featured.title}</h2>
            <p className="soft-note">{featured.desc}</p>
            <p className="soft-meta">{featured.date}, {featured.time} de lecture</p>
            <span className="soft-button">Lire l’article</span>
          </div>
        </a>
      )}

      {/* Un seul thème : filtrer ne changerait rien */}
      {categories.length > 1 && (
        <div className="soft-chips blog-listing__filters" role="group" aria-label="Filtrer les articles">
          {['Tous', ...categories].map(category => (
            <button
              key={category}
              type="button"
              aria-pressed={activeFilter === category}
              onClick={() => handleFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <div className="blog-listing__grid">
        {filtered.slice(0, visibleCount).map((article, i) => (
          <a
            key={article.id}
            href={article.href}
            className="soft-card blog-listing__card"
            style={{ animationDelay: `${(i % 4) * 80}ms` }}
            data-hoverable="true"
            {...catHandlers(article.id)}
          >
            <ArticlePicture article={article} />
            <h3>{article.title}</h3>
            <p className="soft-note">{article.desc}</p>
            <p className="soft-meta">{article.date}, {article.time} de lecture</p>
          </a>
        ))}
      </div>

      {visibleCount < filtered.length && (
        <div className="soft-actions">
          <button type="button" className="soft-button soft-button--outline" data-hoverable="true" onClick={loadMore}>
            Plus de douceurs
          </button>
        </div>
      )}
    </div>
  )
}

export default BlogListingClient
