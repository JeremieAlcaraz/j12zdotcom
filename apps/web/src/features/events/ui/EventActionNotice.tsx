/** Résultat d'une inscription ou d'une désinscription, quand la fiche ne le montre pas autrement. */
export default function EventActionNotice({ message, className = '' }: { message: string; className?: string }) {
  return (
    <p
      role="status"
      className={`rounded-2xl border px-4 py-3 text-center text-sm font-bold ${className}`}
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ds-primary) 8%, var(--event-card-bg))',
        borderColor: 'color-mix(in srgb, var(--ds-primary) 22%, var(--card-border))',
        color: 'var(--ds-text)',
      }}
    >
      {message}
    </p>
  )
}
