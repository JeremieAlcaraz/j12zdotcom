import { describe, expect, test } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import EventLevelBadge from './EventLevelBadge.tsx'
import EventPrerequisitesSection from './EventPrerequisitesSection.tsx'

function visibleText(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

describe('event level presentation', () => {
  test('renders a French, focusable level badge linked to the guide', () => {
    const html = renderToStaticMarkup(
      React.createElement(EventLevelBadge, { level: 'beginner' }),
    )

    expect(html).toContain('href="/events/niveaux-et-prerequis#level-beginner"')
    expect(html).toContain('focus-visible:ring-2')
    expect(html).toContain('Débutant')
    expect(visibleText(html)).not.toContain('beginner')
  })

  test('explains free access without showing a paid-tool warning', () => {
    const html = renderToStaticMarkup(
      React.createElement(EventPrerequisitesSection, {
        level: 'beginner',
        prerequisites: {
          paidToolsRequired: false,
          preparationRequired: false,
          tools: [
            {
              id: 'notion',
              label: 'Notion',
              required: true,
              access: 'free',
              acceptedPlans: [],
            },
          ],
          preparation: [],
        },
      }),
    )

    const text = visibleText(html)
    expect(text).toContain('Ce qu’il te faut')
    expect(html).toContain('href="/events/niveaux-et-prerequis#level-beginner"')
    expect(text).toContain('Compte gratuit accepté · requis')
    expect(text).toContain('Aucune préparation particulière n’est nécessaire.')
    expect(text).not.toContain('Outil payant requis')
  })

  test('shows paid plans and preparation before registration', () => {
    const html = renderToStaticMarkup(
      React.createElement(EventPrerequisitesSection, {
        level: 'intermediate',
        prerequisites: {
          paidToolsRequired: true,
          preparationRequired: true,
          tools: [
            {
              id: 'notion',
              label: 'Notion',
              required: true,
              access: 'paid',
              acceptedPlans: ['plus', 'business'],
            },
          ],
          preparation: ['Dupliquer le modèle avant l’atelier.'],
        },
      }),
    )

    const text = visibleText(html)
    expect(text).toContain('Outil payant requis')
    expect(text).toContain('Abonnement Plus ou Business · requis')
    expect(text).toContain('À préparer avant l’atelier')
    expect(text).toContain('Dupliquer le modèle avant l’atelier.')
  })

  test('keeps historical events without metadata empty', () => {
    expect(renderToStaticMarkup(React.createElement(EventPrerequisitesSection))).toBe('')
  })
})
