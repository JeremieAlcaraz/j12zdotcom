import { useState } from 'react'
import { Star } from 'lucide-react'
import { motion } from 'motion/react'

interface StarRatingProps {
  rating: number | null
  onChange: (rating: number) => void
  readonly?: boolean
}

export default function StarRating({ rating, onChange, readonly = false }: StarRatingProps) {
  const [hoveredRating, setHoveredRating] = useState<number | null>(null)

  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = hoveredRating !== null ? star <= hoveredRating : star <= (rating ?? 0)

        return (
          <motion.button
            key={star}
            type="button"
            disabled={readonly}
            whileHover={!readonly ? { scale: 1.2, rotate: 5 } : {}}
            whileTap={!readonly ? { scale: 0.9 } : {}}
            onMouseEnter={() => !readonly && setHoveredRating(star)}
            onMouseLeave={() => !readonly && setHoveredRating(null)}
            onClick={() => !readonly && onChange(star)}
            className={`relative p-1 transition-colors ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
          >
            <Star
              size={40}
              className={`transition-all duration-300 ${
                isFilled
                  ? 'fill-yellow-400 stroke-yellow-500'
                  : 'fill-transparent stroke-slate-300'
              }`}
            />
            {isFilled && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="w-2 h-2 bg-white rounded-full blur-[2px] opacity-50 translate-x-[-4px] translate-y-[-4px]" />
              </motion.div>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
