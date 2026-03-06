import { ArrowRight } from 'lucide-react'

const BLOG_GRADIENTS = [
  'from-rose-50 to-amber-50',
  'from-amber-50 to-orange-50',
  'from-sky-50 to-teal-50',
  'from-emerald-50 to-cyan-50',
  'from-violet-50 to-pink-50',
  'from-pink-50 to-rose-50',
  'from-teal-50 to-emerald-50',
  'from-orange-50 to-yellow-50',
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
  cover,
  onClick,
  onHoverStart,
  onHoverEnd,
}: BlogCardClientProps) => {
  const gradient = pickGradient(href)

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 transition-colors duration-300 hover:bg-base-200/50 cursor-pointer"
      style={{ animationDelay: `${Math.min(index * 25, 300)}ms` }}
      onClick={onClick}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      {/* Cover */}
      <div className={`relative h-52 w-full overflow-hidden rounded-t-3xl bg-gradient-to-br ${gradient}`}>
        {cover ? (
          <img
            src={cover}
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0" />
        )}
        {/* Badge catégorie */}
        {tag && (
          <div className="absolute top-4 left-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase transition-transform hover:scale-105 bg-primary/15 text-primary">
              {tag}
            </span>
          </div>
        )}
      </div>

      {/* Corps */}
      <div className="flex flex-grow flex-col p-6">
        <h2
          className="mb-2 line-clamp-2 font-serif text-xl font-semibold leading-snug text-base-content transition-colors group-hover:text-primary"
        >
          {title}
        </h2>

        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-base-content/60">
          {excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between">
          <span className="text-sm font-medium text-base-content/70">{author}</span>

          <div className="flex h-8 w-8 translate-x-[-6px] items-center justify-center rounded-full bg-primary/10 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
            <ArrowRight className="h-4 w-4 text-primary" />
          </div>
        </div>
      </div>
    </article>
  )
}

export default BlogCardClient
