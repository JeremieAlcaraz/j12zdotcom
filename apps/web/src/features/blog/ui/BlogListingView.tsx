import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import BlogCardClient from '@features/blog/ui/BlogCardClient'

export type BlogListingItem = {
  id: string
  href: string
  title: string
  excerpt: string
  author: string
  tag: string
  cover?: string | null
}

export type BlogListingViewProps = {
  items: BlogListingItem[]
  onItemClick: (item: BlogListingItem) => void
  setCatMessage: (msg: string | null, durationMs?: number) => void
}

export const BlogListingView = ({ items, onItemClick, setCatMessage }: BlogListingViewProps) => {
  const [visibleRows, setVisibleRows] = useState(4)
  const itemsPerRow = 4
  const visibleCount = visibleRows * itemsPerRow
  const visibleItems = items.slice(0, visibleCount)
  const hasMore = visibleCount < items.length

  useEffect(() => {
    const timer = window.setTimeout(() => setCatMessage(null), 4000)
    return () => window.clearTimeout(timer)
  }, [setCatMessage])

  const loadMore = () => {
    setVisibleRows((prev) => prev + 2)
    setCatMessage('On ouvre encore quelques articles tout doux 🌸', 2000)
  }

  const handleHoverItem = (item: BlogListingItem) => {
    const phrases = [
      'Oh, quel joli article 🌷',
      'Cette lecture est tres apaisante 🍃',
      'Un de mes petits favoris ✨',
      'Ca merite une lecture au calme 💫',
      'Pure douceur editoriale 🌸',
      'Miaou, superbe selection 🐾',
      'Un grand classique tout doux 🤍',
      'Quelle belle inspiration 🎨',
    ]
    const phraseIndex = item.id.length % phrases.length
    const phrase = phrases[phraseIndex] ?? phrases[0]
    setCatMessage(phrase)
  }

  const handleHoverEnd = () => {
    setCatMessage(null)
  }

  return (
    <div className="pb-24">
      <header className="shop-hero-reveal relative mx-auto max-w-7xl px-6 pt-24 pb-16 text-center">
        <h1
          className="mb-4 text-5xl font-semibold tracking-tight md:text-7xl"
          style={{ color: 'var(--shop-text-primary)' }}
        >
          Essentiels choisis avec douceur 🌸
        </h1>
        <p className="mx-auto max-w-2xl text-lg" style={{ color: 'var(--shop-text-muted)' }}>
          Des articles rediges en douceur rien que pour vous 💜
        </p>
      </header>

      <main className="relative mx-auto max-w-[1600px] px-6">
        <div className="perspective-1000 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleItems.map((item, index) => (
            <BlogCardClient
              key={item.id}
              id={item.id}
              href={item.href}
              title={item.title}
              excerpt={item.excerpt}
              author={item.author}
              tag={item.tag}
              cover={item.cover}
              index={index}
              onClick={() => onItemClick(item)}
              onHoverStart={() => handleHoverItem(item)}
              onHoverEnd={handleHoverEnd}
            />
          ))}
        </div>

        {hasMore && (
          <div className="mt-24 flex justify-center">
            <button
              onClick={loadMore}
              data-hoverable="true"
              className="group relative flex cursor-none items-center gap-2 rounded-full border px-8 py-4 font-medium shadow-sm backdrop-blur-sm transition-all active:scale-95 hover:shadow-lg"
              style={{
                borderColor: 'var(--shop-border-subtle)',
                backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 88%, transparent)',
                color: 'var(--shop-text-muted)',
              }}
            >
              <span>Voir plus de douceurs</span>
              <Loader2 className="absolute right-3 h-4 w-4 animate-spin opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          </div>
        )}

        {!hasMore && (
          <div className="mt-20 text-center text-sm" style={{ color: 'var(--shop-text-subtle)' }}>
            Tu as decouvert toute l inspiration disponible 🫶
          </div>
        )}
      </main>
    </div>
  )
}

export default BlogListingView
