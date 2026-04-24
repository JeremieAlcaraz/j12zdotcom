import { forwardRef } from 'react'
import { EventHeroLayout } from './layouts/EventHeroLayout'
import { Mascot } from './Mascot'
import type { Event } from '../types/event'

type CoverCanvasProps = {
  event: Event
}

export const CoverCanvas = forwardRef<HTMLDivElement, CoverCanvasProps>(
  ({ event }, ref) => {
    return (
      <div
        ref={ref}
        style={{ width: 1200, height: 630 }}
        className="relative overflow-hidden rounded-2xl shadow-2xl"
      >
        <EventHeroLayout
          event={event}
          mascotSlot={
            event.mascot ? (
              <Mascot posture={event.mascot.posture} height={540} />
            ) : undefined
          }
        />
      </div>
    )
  }
)

CoverCanvas.displayName = 'CoverCanvas'
