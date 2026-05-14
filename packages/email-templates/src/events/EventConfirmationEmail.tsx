import * as React from "react"
import { EventLifecycleEmail, lifecycleDefinitions } from "./EventLifecycleEmail"
import type { EventRenderContext } from "./event-rendering"

export function EventConfirmationEmail({ context }: { context: EventRenderContext }) {
  return <EventLifecycleEmail definition={lifecycleDefinitions.event_confirmation} context={context} />
}
