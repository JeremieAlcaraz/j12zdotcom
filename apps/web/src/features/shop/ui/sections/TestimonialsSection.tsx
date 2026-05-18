// Client-side testimonials fetcher for hydration
// Wraps BFF endpoint and displays testimonials

import { useEffect, useState } from 'react'
import { Star, Quote } from 'lucide-react'

export type TestimonialDto = {
  id: string
  quote: string
  author: string
  role?: string
  rating: number
  photo?: string
}

type TestimonialsSectionProps = {
  sectionId: string
  title: string
  offerSlugs: string[]
  offerTypes: string[]
  limit?: number
}

const fallbackAvatar = (author: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author)}`

const cardColors = [
  'color-mix(in srgb, var(--ds-primary) 12%, var(--shop-surface-1))',
  'color-mix(in srgb, var(--ds-secondary) 14%, var(--shop-surface-1))',
  'color-mix(in srgb, var(--ds-accent) 60%, var(--shop-surface-1))',
  'color-mix(in srgb, var(--ds-warning) 16%, var(--shop-surface-1))',
  'color-mix(in srgb, var(--ds-success) 14%, var(--shop-surface-1))',
  'color-mix(in srgb, var(--ds-bg-muted) 72%, var(--shop-surface-1))',
]

export function TestimonialsSection({
  sectionId,
  title,
  offerSlugs,
  offerTypes,
  limit = 12,
}: TestimonialsSectionProps) {
  const [testimonials, setTestimonials] = useState<TestimonialDto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('limit', String(limit))
    offerSlugs.forEach(slug => params.append('offerSlugs', slug))
    offerTypes.forEach(type => params.append('offerTypes', type))

    fetch(`/bff/testimonials?${params}`)
      .then(res => res.json())
      .then(body => {
        setTestimonials(body.data ?? [])
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [limit, offerSlugs.join(','), offerTypes.join(',')])

  if (loading) {
    return (
      <div id={sectionId} className="py-12 md:py-16">
        <div className="rounded-[2rem] px-6 py-10 md:px-10" style={{ backgroundColor: 'var(--shop-page-bg-muted)' }}>
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="text-4xl font-serif font-medium md:text-5xl" style={{ color: 'var(--shop-text-primary)' }}>
                {title}
              </h2>
            </div>
            <div className="text-center" style={{ color: 'var(--shop-text-muted)' }}>
              Chargement...
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (testimonials.length === 0) {
    return null
  }

  return (
    <div id={sectionId} className="py-12 md:py-16">
      <div className="rounded-[2rem] px-6 py-10 md:px-10" style={{ backgroundColor: 'var(--shop-page-bg-muted)' }}>
        <div className="mx-auto max-w-6xl overflow-hidden">
          <div className="mb-12 text-center">
            <h2 className="text-4xl font-serif font-medium md:text-5xl" style={{ color: 'var(--shop-text-primary)' }}>
              {title}
            </h2>
          </div>

          <div className="columns-1 gap-8 space-y-8 md:columns-2 lg:columns-3">
            {testimonials.map((item, index) => {
              const avatar = item.photo?.trim() || fallbackAvatar(item.author)
              const cardColor = cardColors[index % cardColors.length]

              return (
                <article
                  key={item.id}
                  className="group relative mb-8 break-inside-avoid rounded-[2rem] p-8 transition-all duration-200 hover:-translate-y-1"
                  style={{
                    backgroundColor: cardColor,
                    border: '1px solid var(--shop-border-subtle)',
                    boxShadow: 'var(--shop-shadow-card)',
                  }}
                >
                  <div className="absolute top-6 right-8" style={{ color: 'color-mix(in srgb, var(--shop-text-subtle) 32%, transparent)' }}>
                    <Quote size={40} fill="currentColor" />
                  </div>

                  <div className="mb-6 flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={`${item.id}-${i}`}
                        size={16}
                        style={
                          i < item.rating
                            ? { color: 'var(--ds-warning)', fill: 'var(--ds-warning)' }
                            : { color: 'color-mix(in srgb, var(--shop-border-subtle) 90%, transparent)', fill: 'transparent' }
                        }
                      />
                    ))}
                  </div>

                  <blockquote className="mb-8 text-lg leading-relaxed italic" style={{ color: 'var(--shop-text-muted)' }}>
                    "{item.quote}"
                  </blockquote>

                  <footer className="flex items-center gap-4">
                    <img
                      src={avatar}
                      alt={item.author}
                      className="h-12 w-12 rounded-full object-cover"
                      onError={e => {
                        e.currentTarget.src = fallbackAvatar(item.author)
                      }}
                    />
                    <div>
                      <div className="font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
                        {item.author}
                      </div>
                      {item.role && (
                        <div className="text-sm" style={{ color: 'var(--shop-text-subtle)' }}>
                          {item.role}
                        </div>
                      )}
                    </div>
                  </footer>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}