import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'bun:test'

import ForgotPasswordView from './ForgotPasswordView.tsx'
import ResetPasswordView from './ResetPasswordView.tsx'
import SignInView from './SignInView.tsx'
import SignUpView from './SignUpView.tsx'

/** Le HTML servi, avant React : un champ actif pourrait partir dans l'adresse de la page (#1318). */
describe.each([
  ['connexion', SignInView, 'password'],
  ['inscription', SignUpView, 'password'],
  ['nouveau mot de passe', ResetPasswordView, 'newPassword'],
  ['mot de passe oublié', ForgotPasswordView, 'email'],
])('formulaire de %s avant le chargement', (_name, View, field) => {
  const html = renderToStaticMarkup(React.createElement(View))

  it('enferme tout le formulaire dans un fieldset désactivé', () => {
    expect(html).toContain(`name="${field}"`)

    const start = html.indexOf('<fieldset disabled=""')
    const end = html.indexOf('</fieldset>', start)
    expect(start).toBeGreaterThan(-1)
    expect(html.indexOf('<form')).toBeGreaterThan(start)
    expect(html.lastIndexOf('</form>')).toBeLessThan(end)
  })
})
