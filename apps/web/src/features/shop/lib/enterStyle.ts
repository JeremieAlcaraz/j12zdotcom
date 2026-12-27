import '@features/shop/ui/shop-enter.css'
import type { CSSProperties } from 'react'

/** Entrée d'un bloc en CSS : il est dans le HTML et s'anime sans attendre le JavaScript. */
export const enterStyle = (delayMs: number, fromTransform: string, durationMs = 420): CSSProperties =>
  ({
    '--shop-enter-from': fromTransform,
    transform: 'translate3d(0,0,0) scale(1)',
    animationName: 'var(--shop-enter)',
    animationDuration: `${durationMs}ms`,
    animationTimingFunction: 'cubic-bezier(0.22,1,0.36,1)',
    animationDelay: `${delayMs}ms`,
    animationFillMode: 'backwards',
  }) as CSSProperties
