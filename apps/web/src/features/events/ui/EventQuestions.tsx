import type { EventSections } from '../lib/eventSections'
import EventCommentsSection from './EventCommentsSection'

interface EventQuestionsProps {
  eventSlug: string
  sections: EventSections
  isPast: boolean
  hasReplay: boolean
}

const QUESTIONS = [
  {
    question: 'Est-ce que je dois participer\u00a0?',
    validUntil: 'replay',
    answer: 'Non. Tu peux pratiquer en même temps que moi, ou simplement regarder.',
  },
  {
    question: 'Quand est-ce que je reçois le lien de la visio\u00a0?',
    validUntil: 'event',
    answer: 'Après ton inscription.',
  },
  {
    question: 'Et si je ne peux plus venir\u00a0?',
    validUntil: 'event',
    answer: 'Tu peux te désinscrire depuis cette page. Un Ticket Rose n’est pas rendu. Un Ticket Violet est rendu si tu te désinscris au moins 24\u00a0h avant.',
  },
]

const COMMENTS_ID = 'comments-section'

function focusComments() {
  const comments = document.getElementById(COMMENTS_ID)
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  const textarea = comments?.querySelector('textarea')
  const target = textarea ?? comments
  target?.scrollIntoView({ behavior, block: 'center' })
  textarea?.focus({ preventScroll: true })
}

/** La même FAQ avant et après ; une question disparaît quand sa réponse ne vaut plus. */
export default function EventQuestions({ eventSlug, sections, isPast, hasReplay }: EventQuestionsProps) {
  const lists = [
    { question: 'Est-ce pour toi\u00a0?', items: sections.audience },
    { question: 'Avec quoi tu repars\u00a0?', items: sections.takeaways },
    { question: 'De quoi tu as besoin\u00a0?', items: sections.needs },
  ].filter(({ items }) => items.length > 0)
  const questions = QUESTIONS.filter(({ validUntil }) => !isPast || (validUntil === 'replay' && hasReplay))

  return (
    <section className="soft-wrap soft-section event-questions">
      <div className="event-questions__faq">
        <div>
          <h2>Tes questions</h2>
          <p>Il en manque une{'\u00A0'}? Écris-moi.</p>
          <button type="button" className="soft-button soft-button--outline" onClick={focusComments}>Poser une question</button>
        </div>
        <div>
          {lists.map(({ question, items }, index) => (
            <details key={question} open={index === 0}>
              <summary>{question}</summary>
              <ul className="event-checks">{items.map(item => <li key={item}>{item}</li>)}</ul>
            </details>
          ))}
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
      <EventCommentsSection eventSlug={eventSlug} />
    </section>
  )
}
