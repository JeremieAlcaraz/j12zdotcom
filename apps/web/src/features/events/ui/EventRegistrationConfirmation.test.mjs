import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'bun:test'

import EventRegistrationConfirmation from './EventRegistrationConfirmation.tsx'

const render = outcome => renderToStaticMarkup(
  React.createElement(EventRegistrationConfirmation, { outcome }),
)

describe('EventRegistrationConfirmation', () => {
  it('confirms a new registration, its email, and the calendar invitation', () => {
    const html = render('registered')

    expect(html).toContain('role="status"')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('Tu es inscrit(e) !! 🎉')
    expect(html).toContain('Toutes les infos ont été envoyées par mail 🫶')
    expect(html).toContain('invitation pour ajouter l’événement à ton agenda')
  })

  it('does not claim that a new email was sent for an existing registration', () => {
    const html = render('already_registered')

    expect(html).toContain('Tu es déjà inscrit(e) !')
    expect(html).toContain('dans ton email de confirmation')
    expect(html).not.toContain('ont été envoyées')
  })
})
