/** Range le texte d'une fiche événement : les étapes et « Est-ce pour toi ? » ont leur place, le reste garde la sienne. */
export interface EventSections {
  steps: string[]
  audience: string[]
  /** Listes « Prérequis » et « Ce que tu emportes » : elles vont dans la FAQ. */
  needs: string[]
  /** « En deux mots » : l'atelier expliqué à quelqu'un qui le découvre. */
  summary: string
  /** « Tu repars avec » : une phrase, sur la table du mot d'accueil. */
  takeaway: string
  takeaways: string[]
  /** Le texte restant, en Markdown : rien n'est perdu. */
  rest: string
}

const STEPS_TITLE = /faire ensemble|on va explorer|tu vas apprendre|tu apprendras/i
const AUDIENCE_TITLE = /^(est-ce pour toi|pour qui)/i
const RULE = /^(-{3,}|\*{3,})$/
const NEEDS_TITLE = /^prérequis/i
const TAKEAWAYS_TITLE = /emporter|retiendras|gagnes vraiment|repartirez/i
const SUMMARY_TITLE = /^en deux mots$/i
const TAKEAWAY_TITLE = /^tu repars avec$/i
const MAX_STEP_LENGTH = 180
/** Déjà écrit sur le billet. */
const ON_TICKET = /^- \*\*(date|heure|lieu)\*\*\s*:[^·]*$/i

function readList(lines: string[]): string[] | null {
  const content = lines.map(line => line.trim()).filter(Boolean)
  return content.length > 0 && content.every(line => line.startsWith('- ')) ? content.map(line => line.slice(2).trim()) : null
}

const isShortList = (items: string[]) =>
  items.length >= 2 && items.length <= 4 && items.every(item => item.length <= MAX_STEP_LENGTH && !item.includes(' · '))

export function splitEventBody(body: string): EventSections {
  const [intro = '', ...parts] = body.replace(/\r\n?/g, '\n').split(/^(?=## )/m)
  const sections: EventSections = { steps: [], audience: [], needs: [], summary: '', takeaway: '', takeaways: [], rest: '' }
  const kept: string[] = body.trim().startsWith('## ') ? [] : [intro.trim()]
  if (kept.length === 0) parts.unshift(intro)

  for (const part of parts) {
    const [heading = '', ...lines] = part.trim().split('\n')
    const title = heading.replace(/^##\s*/, '')
    // Après un filet, le texte n'appartient plus à la rubrique.
    const rule = lines.findIndex(line => RULE.test(line.trim()))
    const own = rule === -1 ? lines : lines.slice(0, rule)
    const after = rule === -1 ? '' : lines.slice(rule + 1).join('\n').trim()
    const items = readList(own)

    if (items && sections.steps.length === 0 && STEPS_TITLE.test(title) && isShortList(items)) {
      sections.steps = items
    } else if (items && sections.audience.length === 0 && AUDIENCE_TITLE.test(title) && !items.some(item => item.endsWith(':'))) {
      sections.audience = items
    } else if (items && sections.needs.length === 0 && NEEDS_TITLE.test(title)) {
      sections.needs = items
    } else if (items && sections.takeaways.length === 0 && TAKEAWAYS_TITLE.test(title)) {
      sections.takeaways = items
    } else if (SUMMARY_TITLE.test(title)) {
      sections.summary = own.join(' ').trim()
    } else if (TAKEAWAY_TITLE.test(title)) {
      sections.takeaway = own.join(' ').trim()
    } else {
      const text = own.filter(line => !ON_TICKET.test(line.trim())).join('\n').trim()
      if (text) kept.push(`${heading}\n\n${text}`)
    }
    if (after) kept.push(after)
  }

  sections.rest = kept.filter(Boolean).join('\n\n')
  return sections
}
