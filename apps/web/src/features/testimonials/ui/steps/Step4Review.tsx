import type { WizardData } from '../types'
import ReviewPhoto from '../ReviewPhoto'
import { ReviewStar } from '../StarRating'

export default function Step4Review({ data }: { data: Partial<WizardData> }) {
  return (
    <>
      <div>
        <h2>Une dernière lecture</h2>
        <p className="soft-note">Je relis chaque avis avant de le publier.</p>
      </div>
      <div className="review-card" data-tone="pale">
        <div className="review-who">
          <ReviewPhoto name={data.name} avatar={data.avatar} />
          <p>
            <b>{data.name}</b>
            {data.role && <small>{data.role}</small>}
          </p>
        </div>
        {data.type === 'video' ? <p>{data.videoUrl}</p> : <p>«&nbsp;{data.quote}&nbsp;»</p>}
        <div className="review-stars review-stars--small" role="img" aria-label={`${data.rating} sur 5`}>
          {[1, 2, 3, 4, 5].map(star => <ReviewStar key={star} isFilled={star <= (data.rating ?? 0)} />)}
        </div>
      </div>
    </>
  )
}
