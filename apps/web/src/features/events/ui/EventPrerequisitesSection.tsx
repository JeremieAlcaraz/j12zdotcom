import { CircleDollarSign, ClipboardCheck, ExternalLink, Wrench } from 'lucide-react'
import type { EventLevel, EventPrerequisites } from '../model/types'
import {
  EVENT_LEVEL_GUIDE_HREF,
  formatAcceptedPlans,
  getEventLevelCopy,
} from '../lib/eventLevels'
import EventLevelBadge from './EventLevelBadge'

export interface EventPrerequisitesSectionProps {
  level?: EventLevel
  prerequisites?: EventPrerequisites
}

function toolRequirement(tool: EventPrerequisites['tools'][number]): string {
  const requirement = tool.required ? 'requis' : 'facultatif'
  if (tool.access === 'free') return `Compte gratuit accepté · ${requirement}`

  const plans = formatAcceptedPlans(tool.acceptedPlans)
  return `${plans ? `Abonnement ${plans}` : 'Abonnement payant'} · ${requirement}`
}

export default function EventPrerequisitesSection({
  level,
  prerequisites,
}: EventPrerequisitesSectionProps) {
  if (!level && !prerequisites) return null

  const levelCopy = level ? getEventLevelCopy(level) : null

  return (
    <section
      aria-labelledby="event-prerequisites-title"
      className="rounded-[32px] border p-6 soft-shadow sm:p-8"
      style={{
        backgroundColor: 'var(--event-card-bg)',
        borderColor: 'var(--card-border)',
        boxShadow: 'var(--event-card-glow)',
      }}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="event-prerequisites-title" className="text-2xl font-bold font-display">
          Niveau et prérequis
        </h2>
        {level ? <EventLevelBadge level={level} /> : null}
      </div>

      {levelCopy ? (
        <div className="mb-6">
          <p className="font-semibold" style={{ color: 'var(--ds-text)' }}>
            {levelCopy.shortDescription}
          </p>
          <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--card-text-muted)' }}>
            {levelCopy.detailDescription}
          </p>
        </div>
      ) : null}

      {prerequisites?.paidToolsRequired ? (
        <div
          className="mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-bold"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--ds-warning) 12%, var(--event-card-bg))',
            borderColor: 'color-mix(in srgb, var(--ds-warning) 40%, transparent)',
            color: 'color-mix(in srgb, var(--ds-warning) 65%, var(--ds-text))',
          }}
        >
          <CircleDollarSign aria-hidden="true" className="h-4 w-4" />
          Outil payant requis
        </div>
      ) : null}

      {prerequisites?.tools.length ? (
        <div className="mb-6">
          <h3 className="mb-3 flex items-center gap-2 font-bold">
            <Wrench aria-hidden="true" className="h-4 w-4" style={{ color: 'var(--ds-primary)' }} />
            Outils nécessaires
          </h3>
          <ul className="space-y-2">
            {prerequisites.tools.map(tool => (
              <li
                key={tool.id}
                className="flex flex-col gap-0.5 rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 6%, transparent)' }}
              >
                <span className="font-semibold">{tool.label}</span>
                <span className="text-sm" style={{ color: 'var(--card-text-muted)' }}>
                  {toolRequirement(tool)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {prerequisites?.preparationRequired && prerequisites.preparation.length > 0 ? (
        <div className="mb-6">
          <h3 className="mb-3 flex items-center gap-2 font-bold">
            <ClipboardCheck aria-hidden="true" className="h-4 w-4" style={{ color: 'var(--ds-primary)' }} />
            À préparer avant l’atelier
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed" style={{ color: 'var(--card-text-muted)' }}>
            {prerequisites.preparation.map(step => <li key={step}>{step}</li>)}
          </ul>
        </div>
      ) : (
        <p className="mb-6 text-sm" style={{ color: 'var(--card-text-muted)' }}>
          Aucune préparation particulière n’est nécessaire.
        </p>
      )}

      <a
        href={EVENT_LEVEL_GUIDE_HREF}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-primary)] focus-visible:ring-offset-2"
        style={{ color: 'var(--ds-primary-ink)' }}
      >
        Comment choisir mon niveau ?
        <ExternalLink aria-hidden="true" className="h-4 w-4" />
      </a>
    </section>
  )
}
