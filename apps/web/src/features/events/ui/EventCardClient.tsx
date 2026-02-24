import { ArrowRight } from 'lucide-react'
import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'

const EVENT_GRADIENTS = [
  'bg-gradient-to-br from-rose-100 to-teal-100',
  'bg-gradient-to-br from-amber-100 to-orange-50',
  'bg-gradient-to-br from-blue-100 to-indigo-50',
  'bg-gradient-to-br from-emerald-100 to-teal-50',
] as const

const hashString = (value: string): number => {
  let hash = 0
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) % 2147483647
  }
  return Math.abs(hash)
}

const pickGradient = (seed: string): string =>
  EVENT_GRADIENTS[hashString(seed) % EVENT_GRADIENTS.length] ?? EVENT_GRADIENTS[0]

export type EventCardItem = {
  id: string
  title: string
  subtitle: string
  tag: string
  dateLabel: string
  href: string
}

type EventCardClientProps = {
  item: EventCardItem
  index?: number
}

export const EventCardClient = ({ item, index = 0 }: EventCardClientProps) => {
  const revealDelayMs = Math.min(index * 25, 300)
  const gradient = pickGradient(item.id)

  return (
    <InteractiveCardFrameReact
      interactionPreset="immersive"
      revealDelayMs={revealDelayMs}
      dataHoverable
      onClick={() => {
        window.location.href = item.href
      }}
      className="group relative flex h-full cursor-none flex-col overflow-visible rounded-3xl bg-white shadow-sm hover:shadow-2xl hover:shadow-indigo-200/50"
    >
      <div className={`relative h-64 w-full overflow-hidden rounded-t-3xl ${gradient}`}>
        <div className="absolute inset-0 bg-white/10 transition-colors duration-500 group-hover:bg-transparent" />
        <div className="absolute top-4 left-4 rounded-full bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-wider text-gray-600 shadow-sm backdrop-blur-md">
          {item.tag}
        </div>
      </div>

      <div className="flex flex-grow flex-col rounded-b-3xl bg-white p-6">
        <div className="mb-2 flex items-start justify-between">
          <h2 className="line-clamp-2 text-xl font-medium text-gray-900 transition-colors group-hover:text-indigo-600">
            {item.title}
          </h2>
        </div>

        <p className="mb-4 line-clamp-2 text-sm text-gray-500">{item.subtitle}</p>

        <div className="mt-auto flex items-center justify-between">
          <span className="font-semibold text-gray-900">{item.dateLabel}</span>

          <div className="flex h-8 w-8 translate-x-[-10px] items-center justify-center rounded-full bg-gray-50 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
            <ArrowRight className="h-4 w-4 text-gray-600" />
          </div>
        </div>
      </div>
    </InteractiveCardFrameReact>
  )
}

export default EventCardClient
