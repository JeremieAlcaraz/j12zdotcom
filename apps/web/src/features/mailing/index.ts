/**
 * Mailing Feature — Public API
 */

export type { SendEmailPayload, EmailProvider } from "./lib/types"
export { renderEmail, type RenderedEmail } from "./lib/render"
export { getEmailProvider } from "./lib/index"
