import EventCardClient, { type EventCardItem } from '@features/events/ui/EventCardClient'

export type EventListingViewProps = {
  title: string
  subtitle: string
  items: EventCardItem[]
}

export const EventListingView = ({ title, subtitle, items }: EventListingViewProps) => {
  return (
    <div className="pb-16">
      <header className="shop-hero-reveal relative mx-auto max-w-7xl px-6 pt-24 pb-16 text-center">
        <h1 className="mb-4 text-5xl font-semibold tracking-tight text-gray-900 md:text-7xl">{title}</h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-500">{subtitle}</p>
      </header>

      <main className="relative mx-auto max-w-[1600px] px-6">
        <div className="perspective-1000 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.slice(0, 4).map((item, index) => (
            <EventCardClient key={item.id} item={item} index={index} />
          ))}
        </div>
      </main>
    </div>
  )
}

export default EventListingView
