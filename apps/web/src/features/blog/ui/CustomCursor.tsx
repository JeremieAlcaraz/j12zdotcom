import { useEffect, useRef, useState } from 'react'

export const CustomCursor = () => {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const ringPos = useRef({ x: -100, y: -100 })
  const pointerPos = useRef({ x: -100, y: -100 })
  const [clicked, setClicked] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const mqFine = window.matchMedia('(pointer: fine) and (hover: hover)')
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setEnabled(mqFine.matches && !mqReduce.matches)
    update()
    mqFine.addEventListener('change', update)
    mqReduce.addEventListener('change', update)
    return () => {
      mqFine.removeEventListener('change', update)
      mqReduce.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return

    const tick = () => {
      ringPos.current.x += (pointerPos.current.x - ringPos.current.x) * 0.2
      ringPos.current.y += (pointerPos.current.y - ringPos.current.y) * 0.2
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pointerPos.current.x}px, ${pointerPos.current.y}px, 0)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }

    const move = (e: MouseEvent) => { pointerPos.current = { x: e.clientX - 8, y: e.clientY - 8 } }
    const down = () => setClicked(true)
    const up = () => setClicked(false)
    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      const nextHidden = t.closest('[data-hide-custom-cursor="true"]') !== null
      const next = !nextHidden && (t.tagName === 'BUTTON' || t.tagName === 'A' || t.closest('a') !== null || t.closest('button') !== null || t.closest('[data-hoverable="true"]') !== null)
      setHidden(prev => prev === nextHidden ? prev : nextHidden)
      setHovering(prev => prev === next ? prev : next)
    }

    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('mousedown', down)
    window.addEventListener('mouseup', up)
    window.addEventListener('mouseover', over)
    rafRef.current = window.requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mousedown', down)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('mouseover', over)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <div
        ref={dotRef}
        className="custom-cursor fixed top-0 left-0 pointer-events-none will-change-transform"
        style={{ transform: 'translate3d(-100px,-100px,0)', zIndex: 2147483646 }}
      >
        <div
          className="w-4 h-4 rounded-full transition-transform duration-150"
          style={{
            backgroundColor: 'var(--blog-salmon, var(--color-salmon-300, #FF9AA2))',
            mixBlendMode: 'multiply',
            opacity: hidden ? 0 : 1,
            transform: `scale(${hidden ? 0.2 : clicked ? 0.7 : hovering ? 2.2 : 1})`,
          }}
        />
      </div>
      <div
        ref={ringRef}
        className="custom-cursor fixed top-0 left-0 pointer-events-none will-change-transform"
        style={{ transform: 'translate3d(-100px,-100px,0)', zIndex: 2147483645 }}
      >
        <div
          className="w-4 h-4 rounded-full transition-[transform,opacity] duration-150"
          style={{
            border: '1px solid var(--blog-salmon, var(--color-salmon-300, #FF9AA2))',
            transform: `scale(${clicked ? 1.5 : hovering ? 3.5 : 1.5})`,
            opacity: hidden ? 0 : hovering ? 0.6 : 0.25,
          }}
        />
      </div>
    </>
  )
}

export default CustomCursor
