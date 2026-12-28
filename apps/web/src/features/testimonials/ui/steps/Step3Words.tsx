import type { WizardData } from '../types'
import StarRating from '../StarRating'
import { isValidUrl } from '../isValidUrl'

const MIN_CHARS = 10
const MAX_CHARS = 500
const KNOWN_HOSTS = /youtube\.com|youtu\.be|loom\.com|vimeo\.com/i

const RATING_LABELS: Record<number, string> = {
  5: 'Incroyable !',
  4: 'Super !',
  3: 'Merci !',
  2: 'Merci, je vais faire mieux.',
  1: 'Merci de me le dire.',
}

interface Step3Props {
  data: Partial<WizardData>
  onUpdate: (patch: Partial<WizardData>) => void
}

function WrittenFields({ data, onUpdate }: Step3Props) {
  const { length } = data.quote ?? ''
  const missing = MIN_CHARS - length
  return (
    <label>
      Ton message
      <textarea
        className="soft-field"
        placeholder="Avant, je…"
        maxLength={MAX_CHARS}
        value={data.quote ?? ''}
        onChange={event => onUpdate({ quote: event.target.value })}
      />
      <small>
        {length === 0
          ? `${MIN_CHARS} caractères minimum, ${MAX_CHARS} maximum`
          : missing > 0
            ? `Encore ${missing} caractère${missing > 1 ? 's' : ''}`
            : `${length} caractères sur ${MAX_CHARS}`}
      </small>
    </label>
  )
}

function VideoFields({ data, onUpdate }: Step3Props) {
  const url = data.videoUrl ?? ''
  const isKnownHost = isValidUrl(url) && KNOWN_HOSTS.test(url)
  return (
    <>
      <label>
        Lien de ta vidéo
        <input type="url" className="soft-field" placeholder="https://…" value={url} onChange={event => onUpdate({ videoUrl: event.target.value })} />
        <small>{isKnownHost ? `Lien trouvé : ${new URL(url).hostname}` : 'YouTube, Loom ou Vimeo, 60 secondes maximum'}</small>
      </label>
      <label>
        Durée en secondes
        <input
          type="number"
          className="soft-field"
          placeholder="45"
          min={1}
          max={60}
          value={data.videoDuration ?? ''}
          onChange={event => {
            const seconds = parseInt(event.target.value, 10)
            onUpdate({ videoDuration: Number.isNaN(seconds) ? undefined : Math.min(60, Math.max(1, seconds)) })
          }}
        />
        <small>Si tu la connais</small>
      </label>
    </>
  )
}

export default function Step3Words({ data, onUpdate }: Step3Props) {
  const isVideo = data.type === 'video'
  return (
    <>
      <div>
        <h2>{isVideo ? 'Ta vidéo' : 'Tes mots'}</h2>
        <p className="soft-note">Ce qui a changé pour toi, ce que tu as aimé.</p>
      </div>
      {isVideo ? <VideoFields data={data} onUpdate={onUpdate} /> : <WrittenFields data={data} onUpdate={onUpdate} />}
      <div>
        <b>Ta note</b>
        <StarRating rating={data.rating ?? null} onChange={rating => onUpdate({ rating })} />
        <p className="review-rating" role="status">{data.rating ? RATING_LABELS[data.rating] : ''}</p>
      </div>
    </>
  )
}
