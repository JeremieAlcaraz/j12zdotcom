import { CalendarIcon } from './CalendarIcon'
import { LocationPill } from './LocationPill'
import type { EventMeta as EventMetaType } from '../types/event'

type EventMetaProps = {
  meta: EventMetaType
}

export function EventMeta({ meta }: EventMetaProps) {
  const layout = meta.layout ?? 'inline'

  if (layout === 'stack') {
    return (
      <div className="flex flex-col items-end gap-2">
        <CalendarIcon day={meta.day} month={meta.month} width={96} height={96} />
        {meta.location && <LocationPill>{meta.location}</LocationPill>}
        {meta.format && <LocationPill>{meta.format}</LocationPill>}
        {meta.time && (
          <span className="text-base text-purple-700 opacity-80">⏰ {meta.time}</span>
        )}
        {meta.timezone && (
          <span className="text-sm text-purple-700 opacity-70">🌍 {meta.timezone}</span>
        )}
      </div>
    )
  }

  if (layout === 'badge') {
    return (
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-800">
          {(meta.weekday ? `${meta.weekday} · ` : '') + `${meta.day} ${meta.month}`}
        </span>
        {meta.location && (
          <span className="rounded-full bg-pink-100 px-3 py-1 text-sm font-semibold text-pink-700">
            {meta.location}
          </span>
        )}
        {meta.time && (
          <span className="rounded-full bg-purple-50 px-3 py-1 text-sm text-purple-600">
            {meta.time}
          </span>
        )}
        {meta.format && (
          <span className="rounded-full bg-violet-50 px-3 py-1 text-sm text-violet-700">
            {meta.format}
          </span>
        )}
      </div>
    )
  }

  // inline (default)
  return (
    <div className="flex items-center gap-3 opacity-80">
      <CalendarIcon day={meta.day} month={meta.month} width={56} height={56} />
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-purple-800">
          📅 {(meta.weekday ? `${meta.weekday} · ` : '') + `${meta.day} ${meta.month}`}
          {meta.time && ` · ⏰ ${meta.time}`}
        </span>
        <div className="flex items-center gap-2">
          {meta.format && <LocationPill>{meta.format}</LocationPill>}
          {meta.location && <LocationPill>{meta.location}</LocationPill>}
          {meta.timezone && <span className="text-xs text-purple-600 opacity-70">{meta.timezone}</span>}
        </div>
      </div>
    </div>
  )
}
