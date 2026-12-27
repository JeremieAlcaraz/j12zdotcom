import * as Tooltip from '@radix-ui/react-tooltip'
import { GraduationCap } from 'lucide-react'
import type { EventLevel } from '../model/types'
import {
  EVENT_LEVEL_GUIDE_HREF,
  getEventLevelAccessibilityLabel,
  getEventLevelCopy,
} from '../lib/eventLevels'

export interface EventLevelBadgeProps {
  level: EventLevel
  className?: string
  showAccessibilityLabel?: boolean
}

export default function EventLevelBadge({
  level,
  className = '',
  showAccessibilityLabel = false,
}: EventLevelBadgeProps) {
  const copy = getEventLevelCopy(level)
  const visibleLabel = showAccessibilityLabel
    ? getEventLevelAccessibilityLabel(level)
    : copy.label

  return (
    <Tooltip.Provider delayDuration={180}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <a
            href={`${EVENT_LEVEL_GUIDE_HREF}#level-${level}`}
            onClick={event => event.stopPropagation()}
            className={`relative z-20 inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-primary)] focus-visible:ring-offset-2 ${className}`}
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 10%, var(--event-card-bg))',
              borderColor: 'color-mix(in srgb, var(--ds-primary) 30%, transparent)',
              color: 'var(--ds-primary-ink)',
            }}
            aria-label={`${visibleLabel}. ${copy.shortDescription} Ouvrir le guide des niveaux.`}
          >
            <GraduationCap aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{visibleLabel}</span>
          </a>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            sideOffset={8}
            className="z-[100] max-w-[18rem] rounded-2xl border px-4 py-3 text-sm leading-relaxed shadow-xl"
            style={{
              backgroundColor: 'var(--event-card-bg)',
              borderColor: 'var(--card-border)',
              color: 'var(--ds-text)',
            }}
          >
            <strong className="block font-bold">{copy.label}</strong>
            <span>{copy.shortDescription}</span>
            <Tooltip.Arrow style={{ fill: 'var(--event-card-bg)' }} />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
