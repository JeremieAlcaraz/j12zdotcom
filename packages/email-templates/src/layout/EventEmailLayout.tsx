import * as React from "react"
import { BaseEmail } from "./BaseEmail"

type EventEmailLayoutProps = {
  preview: string
  children: React.ReactNode
  jsonLd?: string | null
}

export function EventEmailLayout({ preview, children, jsonLd }: EventEmailLayoutProps) {
  return (
    <BaseEmail
      preview={preview}
      jsonLd={jsonLd}
      footerReason="Tu reçois ce mail car tu es inscrit·e à un événement."
    >
      {children}
    </BaseEmail>
  )
}
