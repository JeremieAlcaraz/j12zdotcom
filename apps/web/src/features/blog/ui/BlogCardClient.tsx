import { ArrowRight } from 'lucide-react'
import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'

const BLOG_GRADIENTS = [
  'bg-gradient-to-br from-rose-100 to-teal-100',
  'bg-gradient-to-br from-amber-100 to-orange-50',
  'bg-gradient-to-br from-blue-100 to-indigo-50',
  'bg-gradient-to-br from-emerald-100 to-teal-50',
  'bg-gradient-to-br from-violet-100 to-fuchsia-50',
  'bg-gradient-to-br from-cyan-100 to-blue-50',
  'bg-gradient-to-br from-fuchsia-100 to-rose-50',
  'bg-gradient-to-br from-lime-100 to-emerald-50',
] as const

const hashString = (value: string): number => {
  let hash = 0
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) % 2147483647
  }
  return Math.abs(hash)
}

const pickGradient = (seed: string): string =>
  BLOG_GRADIENTS[hashString(seed) % BLOG_GRADIENTS.length] ?? BLOG_GRADIENTS[0]

type BlogCardClientProps = {
  id: string
  href: string
  title: string
  excerpt: string
  author: string
  tag: string
  cover?: string | null
  index?: number
  onClick?: () => void
  onHoverStart?: () => void
  onHoverEnd?: () => void
}

export const BlogCardClient = ({
  href,
  title,
  excerpt,
  author,
  tag,
  index = 0,
  onClick,
  onHoverStart,
  onHoverEnd,
}: BlogCardClientProps) => {
  const revealDelayMs = Math.min(index * 25, 300)
  const gradient = pickGradient(href)

  return (
    <InteractiveCardFrameReact
      interactionPreset="immersive"
      revealDelayMs={revealDelayMs}
      dataHoverable
      onClick={onClick}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      className="shop-product-card group relative flex h-full cursor-none flex-col overflow-visible rounded-3xl bg-[var(--shop-surface-1)]"
    >
      <div className={`relative h-64 w-full overflow-hidden rounded-t-3xl ${gradient}`}>
        <div className="absolute inset-0 bg-white/10 transition-colors duration-500 group-hover:bg-transparent" />
        <div
          className="absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider shadow-sm backdrop-blur-md"
          style={{
            backgroundColor: 'var(--shop-label-bg)',
            color: 'var(--shop-label-text)',
          }}
        >
          {tag}
        </div>
      </div>

      <div className="flex flex-grow flex-col rounded-b-3xl bg-[var(--shop-surface-1)] p-6">
        <div className="mb-2 flex items-start justify-between">
          <h2
            className="line-clamp-2 text-xl font-medium transition-colors"
            style={{ color: 'var(--shop-text-primary)' }}
          >
            {title}
          </h2>
        </div>

        <p className="mb-4 line-clamp-2 text-sm" style={{ color: 'var(--shop-text-muted)' }}>
          {excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between">
          <span className="font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
            {author}
          </span>

          <div
            className="flex h-8 w-8 translate-x-[-10px] items-center justify-center rounded-full opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
            style={{ backgroundColor: 'var(--shop-surface-2)' }}
          >
            <ArrowRight className="h-4 w-4" style={{ color: 'var(--shop-text-muted)' }} />
          </div>
        </div>
      </div>
    </InteractiveCardFrameReact>
  )
}

export default BlogCardClient
