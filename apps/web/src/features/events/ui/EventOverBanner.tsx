import { PlayCircle } from 'lucide-react'

/** Seul changement après la date : le reste de la fiche garde les mêmes textes, pour qui suit le replay. */
export default function EventOverBanner({ replayUrl }: { replayUrl?: string }) {
  return (
    <div className="event-over" role="note">
      <div>
        <strong>Événement terminé</strong>
        <p>{replayUrl ? 'Tu peux le suivre en replay, à ton rythme.' : 'Tu peux encore lire le programme et poser tes questions.'}</p>
      </div>
      {replayUrl ? (
        <a href={replayUrl} target="_blank" rel="noopener noreferrer" className="soft-button">
          <PlayCircle aria-hidden="true" />
          Voir le replay
        </a>
      ) : <a href="/events" className="soft-button">Voir les prochains</a>}
    </div>
  )
}
