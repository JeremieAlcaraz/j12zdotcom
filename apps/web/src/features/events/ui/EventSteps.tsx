import type { PageTone } from '@shared/types/pageTone'
import type { WorkshopStep } from '../model/workshop-pages'

const TONES: PageTone[] = ['lilac', 'blue', 'sun', 'pale']

/** Trois scènes reliées par un chemin. */
export function WorkshopPath({ title, summary, steps }: { title: string; summary?: string; steps: WorkshopStep[] }) {
  return (
    <section className="soft-wrap soft-section">
      <h2>{title}</h2>
      {summary && <p className="soft-lead event-summary">{summary}</p>}
      <div className="workshop-path">
        <svg viewBox="0 0 1152 420" fill="none" aria-hidden="true">
          <path d="M170 145C340 60 420 255 576 255S820 60 985 145" stroke="var(--page-field-line)" strokeWidth="6" strokeDasharray="2 17" strokeLinecap="round" />
        </svg>
        <ol>
          {steps.map(step => (
            <li key={step.title ?? step.text} data-untitled={step.title ? undefined : ''}>
              <div data-tone={step.tone}><img src={step.image} alt="" loading="lazy" /></div>
              {step.title && <h3>{step.title}</h3>}
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Les étapes d'un événement sans dessins : des cartes de couleur numérotées. */
export function NumberedSteps({ title, summary, steps }: { title: string; summary?: string; steps: string[] }) {
  return (
    <section className="soft-wrap soft-section">
      <h2>{title}</h2>
      {summary && <p className="soft-lead event-summary">{summary}</p>}
      <ol className="event-numbers">
        {steps.map((step, index) => (
          <li key={step} data-tone={TONES[index % TONES.length]}>
            <b aria-hidden="true">{index + 1}</b>
            <p>{step}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
