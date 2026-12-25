import type { CSSProperties } from 'react'

export const inboxPopoverStyle = {
  backgroundColor: 'color-mix(in srgb, var(--ds-bg) 96%, var(--ds-primary) 4%)',
  borderColor: 'color-mix(in srgb, var(--ds-border) 78%, var(--ds-primary) 22%)',
  boxShadow: '0 24px 60px -34px color-mix(in srgb, var(--ds-primary) 56%, transparent)',
} satisfies CSSProperties

export const inboxHeaderStyle = {
  backgroundColor: 'color-mix(in srgb, var(--ds-bg-muted) 76%, var(--ds-primary) 8%)',
  borderColor: 'color-mix(in srgb, var(--ds-border) 74%, var(--ds-primary) 18%)',
} satisfies CSSProperties

export const inboxUnreadItemStyle = {
  backgroundColor: 'color-mix(in srgb, var(--ds-primary) 12%, var(--ds-bg) 88%)',
  boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--ds-primary) 12%, transparent)',
} satisfies CSSProperties

export const inboxReadItemStyle = {
  backgroundColor: 'color-mix(in srgb, var(--ds-bg-muted) 38%, transparent)',
} satisfies CSSProperties

export const inboxIconBubbleStyle = {
  backgroundColor: 'color-mix(in srgb, var(--ds-bg) 88%, var(--ds-primary) 6%)',
  color: 'var(--ds-primary-ink)',
  boxShadow: 'var(--card-shadow-sm, 0 1px 2px rgb(0 0 0 / 0.06))',
} satisfies CSSProperties

export const inboxModalStyle = {
  backgroundColor: 'var(--ds-bg)',
  borderColor: 'color-mix(in srgb, var(--ds-border) 76%, var(--ds-primary) 18%)',
  boxShadow: '0 26px 68px -34px color-mix(in srgb, var(--ds-primary) 60%, transparent)',
} satisfies CSSProperties

export const inboxModalIconStyle = {
  backgroundColor: 'color-mix(in srgb, var(--ds-primary) 14%, var(--ds-bg) 86%)',
  color: 'var(--ds-primary-ink)',
} satisfies CSSProperties

export const inboxToastStyle = {
  backgroundColor: 'color-mix(in srgb, var(--ds-text) 92%, var(--ds-primary) 8%)',
  color: 'var(--ds-bg)',
  borderColor: 'color-mix(in srgb, var(--ds-border) 24%, var(--ds-text) 28%)',
  boxShadow: '0 18px 42px -28px color-mix(in srgb, var(--ds-text) 70%, transparent)',
} satisfies CSSProperties
