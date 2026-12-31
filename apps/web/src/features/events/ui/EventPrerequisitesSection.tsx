import type { EventLevel, EventPrerequisites } from '../model/types'
import {
  EVENT_LEVEL_COPY,
  EVENT_LEVEL_GUIDE_HREF,
  formatAcceptedPlans,
  getEventLevelCopy,
} from '../lib/eventLevels'

export interface EventPrerequisitesSectionProps {
  level?: EventLevel
  prerequisites?: EventPrerequisites
  toolNote?: string
}

const TOOL_LOGOS: Record<string, string> = {
  chatgpt: '/images/tools/chatgpt.svg',
  notion: '/images/about/logos/notion.svg',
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
  toolNote,
}: EventPrerequisitesSectionProps) {
  if (!level && !prerequisites) return null

  const tools = prerequisites?.tools ?? []

  return (
    <section aria-labelledby="event-prerequisites-title" className="soft-wrap soft-section">
      <h2 id="event-prerequisites-title">Ce qu’il te faut</h2>
      <div className="event-before">
        {level ? (
          <div data-tone="pale">
            <p className="event-before__label">Le niveau</p>
            <h3>{getEventLevelCopy(level).label}</h3>
            <ol className="event-levels" aria-label="Les quatre niveaux">
              {Object.entries(EVENT_LEVEL_COPY).map(([id, { label }]) => (
                <li key={id} aria-current={id === level ? 'true' : undefined}>{label}</li>
              ))}
            </ol>
            <p>{getEventLevelCopy(level).shortDescription} {getEventLevelCopy(level).detailDescription}</p>
            <a className="soft-link" href={`${EVENT_LEVEL_GUIDE_HREF}#level-${level}`}>Comprendre les niveaux</a>
          </div>
        ) : null}

        {prerequisites ? (
          <div data-tone="sun">
            <p className="event-before__label">{tools.length > 1 ? 'Tes outils' : tools.length === 1 ? 'Ton outil' : 'À prévoir'}</p>
            {tools.length > 0 ? (
              <ul className="event-tools">
                {tools.map(tool => (
                  <li key={tool.id}>
                    {TOOL_LOGOS[tool.id] ? <span><img src={TOOL_LOGOS[tool.id]} alt="" loading="lazy" /></span> : null}
                    <div>
                      <h3>{tool.label}</h3>
                      <p>{toolRequirement(tool)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
            {tools.length > 0 && toolNote ? <p>{toolNote}</p> : null}
            {prerequisites.paidToolsRequired ? <p><strong>Outil payant requis</strong></p> : null}
            {prerequisites.preparationRequired ? (
              <>
                <p><strong>À préparer avant l’atelier</strong></p>
                <ol className="event-checks">{prerequisites.preparation.map(step => <li key={step}>{step}</li>)}</ol>
              </>
            ) : (
              <p>Aucune préparation particulière n’est nécessaire.</p>
            )}
          </div>
        ) : null}
      </div>
    </section>
  )
}
