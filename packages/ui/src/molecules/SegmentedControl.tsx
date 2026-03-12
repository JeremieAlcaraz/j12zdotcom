import React from 'react'

export interface SegmentedOption<T extends string = string> {
  value: T
  label: string
  icon?: React.ReactNode
  /** CSS color value for the active state. Defaults to var(--ds-text). */
  activeColor?: string
}

interface SegmentedControlProps<T extends string = string> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  class?: string
  /** Style du conteneur (background, border…). Par défaut: vars events. */
  containerStyle?: React.CSSProperties
  /** Couleur CSS des labels inactifs. Par défaut: var(--card-text-muted). */
  inactiveColor?: string
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  class: className,
  containerStyle,
  inactiveColor = 'var(--card-text-muted)',
}: SegmentedControlProps<T>) {
  return (
    <div
      className={`flex items-center rounded-xl p-1 shadow-sm border ${className ?? ''}`}
      style={{
        backgroundColor: 'var(--event-card-bg)',
        borderColor: 'var(--card-border)',
        ...containerStyle,
      }}
    >
      {options.map((option) => {
        const isActive = option.value === value
        const color = option.activeColor ?? 'var(--ds-text)'

        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive ? 'shadow-sm' : 'hover:opacity-80'}`}
            style={
              isActive
                ? {
                    backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
                    color,
                  }
                : { color: inactiveColor }
            }
          >
            {option.icon}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
