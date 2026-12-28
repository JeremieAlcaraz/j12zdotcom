import { useState } from 'react'
import { motion } from 'motion/react'

interface StarRatingProps {
  rating: number | null
  onChange: (rating: number) => void
}

/** Cinq étoiles cliquables. */
export default function StarRating({ rating, onChange }: StarRatingProps) {
  const [hoveredRating, setHoveredRating] = useState<number | null>(null)

  return (
    <div className="review-stars" role="group" aria-label="Ta note">
      {[1, 2, 3, 4, 5].map(star => (
        <motion.button
          key={star}
          type="button"
          aria-label={`${star} sur 5`}
          aria-pressed={star === rating}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onMouseEnter={() => setHoveredRating(star)}
          onMouseLeave={() => setHoveredRating(null)}
          onClick={() => onChange(star)}
        >
          <ReviewStar isFilled={star <= (hoveredRating ?? rating ?? 0)} />
        </motion.button>
      ))}
    </div>
  )
}

export function ReviewStar({ isFilled }: { isFilled: boolean }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" data-filled={isFilled || undefined}>
      <path d="M30 6 37 22 54 24 41 36 45 53 30 44 15 53 19 36 6 24 23 22Z" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  )
}
