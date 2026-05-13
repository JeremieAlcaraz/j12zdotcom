import type { ReactNode } from 'react'

type AboutPillTone = 'peach' | 'lavender'

const PILL_CLASS_BY_TONE: Record<AboutPillTone, string> = {
  peach: 'inline-block px-4 py-1.5 rounded-full bg-peach text-ink/80 text-xs tracking-[0.1em] font-semibold uppercase',
  lavender: 'inline-block px-4 py-1.5 rounded-full bg-lavender text-ink/70 text-xs tracking-[0.2em] font-bold uppercase mb-6 shadow-sm',
}

type AboutPillProps = {
  tone: AboutPillTone
  children: ReactNode
  className?: string
}

export function AboutPill({ tone, children, className = '' }: AboutPillProps) {
  return <span className={`${PILL_CLASS_BY_TONE[tone]} ${className}`.trim()}>{children}</span>
}

type AboutBackgroundBlobProps = {
  className: string
}

export function AboutBackgroundBlob({ className }: AboutBackgroundBlobProps) {
  return <div aria-hidden="true" className={`fixed rounded-full pointer-events-none -z-10 ${className}`.trim()} />
}
