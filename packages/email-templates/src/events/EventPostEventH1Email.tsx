import * as React from "react"
import { EventLifecycleEmail, lifecycleDefinitions } from "./EventLifecycleEmail"
import type { EventRenderContext } from "./event-rendering"

export function EventPostEventH1Email({ context }: { context: EventRenderContext }) {
  return <EventLifecycleEmail definition={lifecycleDefinitions.event_post_event_h1} context={context} />
}
