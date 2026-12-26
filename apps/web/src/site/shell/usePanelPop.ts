import { useLayoutEffect, useRef, useState } from 'react'

/** L'élastique de l'ancienne pilule du compte : elle s'étirait en largeur, le panneau s'étire en hauteur. */
const POP: KeyframeAnimationOptions = { duration: 1500, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
const FOLD: KeyframeAnimationOptions = { duration: 350, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }

/** Déplie et replie un panneau. Il reste affiché (`isRendered`) le temps de se replier. */
export function usePanelPop(isOpen: boolean) {
  const panelRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<Animation | null>(null)
  const [isRendered, setIsRendered] = useState(isOpen)

  if (isOpen && !isRendered) setIsRendered(true)

  useLayoutEffect(() => {
    const panel = panelRef.current
    if (!panel) return

    // Repart de la hauteur visible si le panneau était encore en mouvement
    const isMoving = animationRef.current?.playState === 'running'
    const visible = { height: panel.offsetHeight, opacity: getComputedStyle(panel).opacity }
    animationRef.current?.cancel()

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!isOpen) setIsRendered(false)
      return
    }

    const folded = { height: 0, opacity: '0' }
    const unfolded = { height: panel.offsetHeight, opacity: '1' }
    const from = isMoving ? visible : isOpen ? folded : unfolded
    const to = isOpen ? unfolded : folded

    const animation = panel.animate(
      [from, to].map(({ height, opacity }) => ({ height: `${height}px`, opacity, overflow: 'hidden' })),
      isOpen ? POP : FOLD
    )
    animation.onfinish = () => {
      if (!isOpen) setIsRendered(false)
    }
    animationRef.current = animation
  }, [isOpen])

  return { panelRef, isRendered }
}
