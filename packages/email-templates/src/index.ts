import type { EmailTemplateRenderer, RenderedTemplate, SendTemplateEmailInput } from "@jeremie/mailing"
import { renderResetPasswordEmail } from "./auth/ResetPasswordEmail"
import { renderEditorialCampaignEmail, renderEditorialEventEmail } from "./events/EditorialEventEmail"
import { renderEventMeetingFallbackEmail } from "./events/EventMeetingFallbackEmail"
import { renderEventLifecycleEmail } from "./events/render-event-lifecycle-email"
import { renderOrderConfirmationEmail } from "./orders/OrderConfirmationEmail"
import { renderContactNotificationEmail } from "./contact/ContactNotificationEmail"
import type {
  ContactNotificationEmailData,
  EditorialCampaignEmailRequest,
  EditorialEventEmailRequest,
  EventEmailData,
  EventLifecycleTemplate,
  OrderConfirmationEmailData,
  ResetPasswordEmailData,
} from "./types"

export type {
  ContactNotificationEmailData,
  EditorialCampaignEmailRequest,
  EditorialEventEmailData,
  EditorialEventEmailRequest,
  EventEmailData,
  EventLifecycleTemplate,
  OrderConfirmationEmailData,
  RenderedTransactionalEmail,
  RenderTemplateEmailInput,
  ResetPasswordEmailData,
} from "./types"

export {
  getEditorialCampaignDefinition,
  getEditorialEventSlug,
  resolveEditorialCampaignEmail,
  resolveEditorialEventEmail,
} from "./editorial-email-manifests"
export { renderReactEmail } from "./render"
export { OrderConfirmationEmail, renderOrderConfirmationEmail } from "./orders/OrderConfirmationEmail"
export { ResetPasswordEmail, renderResetPasswordEmail } from "./auth/ResetPasswordEmail"
export { ContactNotificationEmail, renderContactNotificationEmail } from "./contact/ContactNotificationEmail"
export { renderEditorialCampaignEmail, renderEditorialEventEmail } from "./events/EditorialEventEmail"
export { renderEventLifecycleEmail } from "./events/render-event-lifecycle-email"
export { EventMeetingFallbackEmail, renderEventMeetingFallbackEmail } from "./events/EventMeetingFallbackEmail"

const eventLifecycleTemplates = new Set<string>([
  "event_confirmation",
  "event_reminder_d1",
  "event_reminder_h1",
  "event_post_event_h1",
])

export class TransactionalEmailTemplateRenderer implements EmailTemplateRenderer {
  async render(input: SendTemplateEmailInput): Promise<RenderedTemplate> {
    if (input.template === "event_editorial") {
      return renderEditorialEventEmail({ request: (input.data ?? {}) as EditorialEventEmailRequest })
    }

    if (input.template === "editorial_campaign") {
      return renderEditorialCampaignEmail({ request: (input.data ?? {}) as EditorialCampaignEmailRequest })
    }

    if (eventLifecycleTemplates.has(input.template)) {
      return renderEventLifecycleEmail({
        to: input.to,
        template: input.template as EventLifecycleTemplate,
        data: (input.data ?? {}) as EventEmailData,
      })
    }

    if (input.template === "event_meeting_fallback") {
      return renderEventMeetingFallbackEmail({
        to: input.to,
        data: (input.data ?? {}) as EventEmailData,
      })
    }

    if (input.template === "order_confirmation") {
      return renderOrderConfirmationEmail((input.data ?? {}) as OrderConfirmationEmailData)
    }

    if (input.template === "reset_password") {
      return renderResetPasswordEmail((input.data ?? {}) as ResetPasswordEmailData)
    }

    if (input.template === "contact_notification") {
      return renderContactNotificationEmail((input.data ?? {}) as ContactNotificationEmailData)
    }

    throw new Error(`[email/template] Unsupported template: ${input.template}`)
  }
}
