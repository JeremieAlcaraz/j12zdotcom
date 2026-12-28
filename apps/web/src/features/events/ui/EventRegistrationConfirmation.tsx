import type { EventRegistrationOutcome } from '../lib/registrationOutcome'

export type EventRegistrationConfirmationProps = {
  outcome: EventRegistrationOutcome
  /** Règle du Ticket Violet, si c'est lui qui a servi. */
  ticketNotice?: string | null
  className?: string
}

export default function EventRegistrationConfirmation({
  outcome,
  ticketNotice,
  className = '',
}: EventRegistrationConfirmationProps) {
  const isNewRegistration = outcome === 'registered'

  return (
    <aside
      className={`rounded-[24px] border p-4 text-left ${className}`}
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ds-primary) 8%, var(--event-card-bg))',
        borderColor: 'color-mix(in srgb, var(--ds-primary) 22%, var(--card-border))',
        color: 'var(--ds-text)',
      }}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl leading-none" aria-hidden="true">
          {isNewRegistration ? '🫶' : '😄'}
        </span>
        <div className="min-w-0">
          <p className="font-display text-lg font-black leading-tight">
            {isNewRegistration ? 'Tu es inscrit(e) !! 🎉' : 'Tu es déjà inscrit(e) !'}
          </p>
          {isNewRegistration ? (
            <div className="mt-2 space-y-1 text-sm leading-relaxed" style={{ color: 'var(--card-text-muted)' }}>
              <p>Toutes les infos ont été envoyées par mail 🫶</p>
              <p>Tu y trouveras aussi une invitation pour ajouter l’événement à ton agenda !</p>
              {ticketNotice && <p>{ticketNotice}</p>}
            </div>
          ) : (
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--card-text-muted)' }}>
              Tu peux retrouver les informations pratiques dans ton email de confirmation.
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}
