import { useState } from 'react'

type Icon = 'heart' | 'clap' | 'star'

interface ReactionButtonProps {
  initialCount?: number
  icon?: Icon
  label?: string
}

const icons: Record<Icon, string> = {
  heart: '♥',
  clap: '👏',
  star: '★',
}

export default function ReactionButton({
  initialCount = 0,
  icon = 'heart',
  label,
}: ReactionButtonProps) {
  const [active, setActive] = useState(false)
  const [count, setCount] = useState(initialCount)

  function toggle() {
    setActive((prev) => !prev)
    setCount((prev) => (active ? prev - 1 : prev + 1))
  }

  const ariaLabel = label
    ? `${active ? 'Retirer' : 'Ajouter'} la réaction ${label}`
    : `${active ? 'Retirer' : 'Ajouter'} la réaction`

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={active}
      aria-label={ariaLabel}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.375rem',
        padding: '0.375rem 0.75rem',
        borderRadius: '9999px',
        border: '1px solid',
        fontSize: '0.875rem',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'transform 150ms ease, background-color 150ms ease',
        transform: active ? 'scale(1.1)' : 'scale(1)',
        backgroundColor: active
          ? 'color-mix(in oklch, var(--color-primary) 10%, transparent)'
          : 'var(--color-base-100)',
        borderColor: active
          ? 'color-mix(in oklch, var(--color-primary) 40%, transparent)'
          : 'var(--color-base-300)',
        color: active ? 'var(--color-primary)' : 'color-mix(in oklch, var(--color-base-content) 60%, transparent)',
      }}
    >
      <span aria-hidden="true">{icons[icon]}</span>
      <span>{count}</span>
    </button>
  )
}
