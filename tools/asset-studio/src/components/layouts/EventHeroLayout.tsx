import { EventMeta } from '../EventMeta'
import type { Event } from '../../types/event'

type EventHeroLayoutProps = {
  event: Event
  mascotSlot?: React.ReactNode
}

export function EventHeroLayout({ event, mascotSlot }: EventHeroLayoutProps) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#FAF7FF]">

      {/* Background texture layer */}
      <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_15%_85%,#B99BEA_0%,transparent_55%),radial-gradient(circle_at_85%_15%,#F7A8C4_0%,transparent_55%)]" />

      {/* EVENT TYPE BADGE — top left, padding généreux pour ne pas être rogné */}
      {event.type && (
        <div className="absolute top-10 left-10 z-10">
          <span className="rounded-full bg-purple-100 px-5 py-2 text-base font-semibold text-purple-700 tracking-wide uppercase whitespace-nowrap">
            {event.type}
          </span>
        </div>
      )}

      {/* META — top right */}
      <div className="absolute top-10 right-10 z-10">
        <EventMeta meta={event.meta} />
      </div>

      {/* TITLE — centré verticalement, zone droite (40%→95% du canvas) */}
      <div className="absolute top-0 bottom-0 right-0 z-10 flex items-center"
           style={{ left: '38%', paddingRight: 56, transform: 'translateX(5rem)' }}>
        <div style={{ maxWidth: 620 }}>
          <h1
            className="font-extrabold leading-tight text-purple-900 tracking-tight"
            style={{ fontSize: 64, lineHeight: 1.1, overflowWrap: 'break-word', wordBreak: 'break-word' }}
          >
            {event.title}
          </h1>
          {event.subtitle && (
            <p className="text-purple-500 font-medium" style={{ fontSize: 26, marginTop: '1.5rem' }}>
              {event.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* MASCOT — bottom left */}
      {mascotSlot && (
        <div className="absolute bottom-0 left-0 z-20 flex items-end">
          {mascotSlot}
        </div>
      )}

    </div>
  )
}
