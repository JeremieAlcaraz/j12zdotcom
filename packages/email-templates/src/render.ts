import { render } from "@react-email/components"
import type { ReactElement } from "react"

export async function renderReactEmail(element: ReactElement): Promise<{ html: string; text: string }> {
  const [html, text] = await Promise.all([
    render(element, { plainText: false }),
    render(element, { plainText: true }),
  ])

  return { html, text }
}
