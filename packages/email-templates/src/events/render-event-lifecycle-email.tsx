import * as React from "react"
import { renderReactEmail } from "../render"
import type { EventEmailData, EventLifecycleTemplate, RenderedTransactionalEmail } from "../types"
import { EventConfirmationEmail } from "./EventConfirmationEmail"
import { EventPostEventH1Email } from "./EventPostEventH1Email"
import { lifecycleDefinitions } from "./EventLifecycleEmail"
import { createEventRenderContext } from "./event-rendering"
import { EventReminderD1Email } from "./EventReminderD1Email"
import { EventReminderH1Email } from "./EventReminderH1Email"

export async function renderEventLifecycleEmail({
  to,
  template,
  data,
}: {
  to: string
  template: EventLifecycleTemplate
  data: EventEmailData
}): Promise<RenderedTransactionalEmail> {
  const context = createEventRenderContext({ to, template, data })
  const element = template === "event_confirmation"
    ? <EventConfirmationEmail context={context} />
    : template === "event_reminder_d1"
      ? <EventReminderD1Email context={context} />
      : template === "event_reminder_h1"
        ? <EventReminderH1Email context={context} />
        : <EventPostEventH1Email context={context} />

  const { html, text } = await renderReactEmail(element)
  return {
    subject: lifecycleDefinitions[template].subject(context.eventTitle),
    html,
    text,
    attachments: lifecycleDefinitions[template].includeCalendarActions ? context.attachments : [],
  }
}
