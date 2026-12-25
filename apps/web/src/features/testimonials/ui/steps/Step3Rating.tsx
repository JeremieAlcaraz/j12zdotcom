import StarRating from '../StarRating'

interface Step3RatingProps {
  rating: number | null
  onChange: (rating: number) => void
}

const RATING_LABELS: Record<number, string> = {
  5: 'Incroyable ! 😍',
  4: 'Super ! ✨',
  3: 'Merci ! 👍',
  2: "On va s'améliorer ! 💪",
  1: 'Oh, on fera mieux ! 🥺',
}

export default function Step3Rating({ rating, onChange }: Step3RatingProps) {
  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-display">Quelle note tu nous donnes ? ⭐</h2>
        <p style={{ color: 'var(--card-text-muted)' }}>Ton avis est précieux pour nous !</p>
      </div>

      <div className="flex flex-col items-center gap-8">
        <div
          className="p-10 rounded-[40px]"
          style={{
            backgroundColor: 'var(--event-card-bg)',
            border: '2px solid var(--card-border)',
            boxShadow: 'var(--card-shadow-xl)',
          }}
        >
          <StarRating rating={rating} onChange={onChange} />
        </div>

        <div className="text-center h-8">
          {rating != null && rating > 0 && (
            <p className="text-xl font-bold animate-bounce" style={{ color: 'var(--ds-primary-ink)' }}>
              {RATING_LABELS[rating]}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
