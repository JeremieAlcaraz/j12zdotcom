import { useState } from 'react'
import { EventForm } from './components/EventForm'
import { PlaygroundNavbar } from './components/PlaygroundNavbar'
import { CoverSVG } from './components/svg/CoverSVG'
import { defaultEvent } from './data/events'
import { useSVGExport } from './hooks/useSVGExport'
import type { CoverFormat, Event } from './types/event'

export default function App() {
  const [event, setEvent] = useState<Event>(defaultEvent)
  const [coverFormat, setCoverFormat] = useState<CoverFormat>('og')
  const { svgRef, exportPNG } = useSVGExport()

  const dimensions = coverFormat === 'card' ? '1200 × 900' : '1200 × 630'

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-b from-violet-50 via-purple-50 to-white">
      <PlaygroundNavbar
        mode="events"
        demoHref="/demo"
        exportLabel="Exporter PNG"
        onExport={() => exportPNG(`cover-${event.type.toLowerCase().replace(/\s+/g, '-')}-${coverFormat}.png`)}
      />

      <div className="grid h-[calc(100vh-85px)] grid-cols-[360px_minmax(0,1fr)] gap-6 p-6 pt-4">
        <aside className="shrink-0 overflow-auto pb-6">
          <EventForm
            event={event}
            coverFormat={coverFormat}
            onChange={setEvent}
            onCoverFormatChange={setCoverFormat}
          />
        </aside>

        <main className="min-w-0 overflow-hidden rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-violet-500">Preview</h2>
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">{dimensions}</span>
          </div>

          <div className="h-[calc(100%-44px)] overflow-auto rounded-xl border border-violet-100 bg-violet-50/60 p-4">
            <div className="flex h-full items-start justify-center">
              <div
                style={{
                  width: coverFormat === 'card' ? 760 : 920,
                  maxWidth: '100%',
                }}
              >
                <CoverSVG event={event} format={coverFormat} svgRef={svgRef} style={{ width: '100%', height: 'auto' }} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
