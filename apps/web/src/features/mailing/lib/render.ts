/**
 * Mailing — React Email renderer
 */

import { render } from "@react-email/components"
import type { ReactElement } from "react"

export interface RenderedEmail {
  html: string
  text: string
}

/**
 * Convertit un composant React Email en { html, text }.
 * - html → envoyé dans le champ html de l'email
 * - text → fallback pour les clients mail sans support HTML
 */
export async function renderEmail(element: ReactElement): Promise<RenderedEmail> {
  const [html, text] = await Promise.all([
    render(element, { plainText: false }),
    render(element, { plainText: true }),
  ])

  return { html, text }
}
