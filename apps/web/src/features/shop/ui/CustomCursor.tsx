import { useEffect, useRef, useState } from 'react'

export const CustomCursor = () => {
  const dotTrackRef = useRef<HTMLDivElement>(null)
  const ringTrackRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const ringPos = useRef({ x: -100, y: -100 })
  const pointerPos = useRef({ x: -100, y: -100 })
  const [clicked, setClicked] = useState(false)
  const [hovering, setHovering] = useState(false)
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

      if (dotTrackRef.current) {
        dotTrackRef.current.style.transform = `translate3d(${pointerPos.current.x}px, ${pointerPos.current.y}px, 0)`
      }
      if (ringTrackRef.current) {
        ringTrackRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`
      }

      rafRef.current = window.requestAnimationFrame(tick)
    }

    const moveCursor = (event: MouseEvent) => {
      pointerPos.current = { x: event.clientX - 8, y: event.clientY - 8 }
    }

    const handleMouseDown = () => setClicked(true)
    const handleMouseUp = () => setClicked(false)
    const handleMouseOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      const nextHovering =
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.closest('[data-hoverable="true"]') !== null
      setHovering((prev) => (prev === nextHovering ? prev : nextHovering))
    }

    window.addEventListener('mousemove', moveCursor, { passive: true })
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('mouseover', handleMouseOver)
    rafRef.current = window.requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
      window.removeEventListener('mousemove', moveCursor)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('mouseover', handleMouseOver)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-[9998] overflow-hidden">
      <div
        ref={dotTrackRef}
        className="absolute top-0 left-0 will-change-transform z-[9999]"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div
          className="w-4 h-4 rounded-full bg-indigo-900 mix-blend-multiply transition-transform duration-150"
          style={{ transform: `scale(${clicked ? 0.8 : hovering ? 2.5 : 1})` }}
        />
      </div>

      <div
        ref={ringTrackRef}
        className="absolute top-0 left-0 will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      >
        <div
          className="w-4 h-4 rounded-full border border-indigo-300 transition-[transform,opacity] duration-150"
          style={{
            transform: `scale(${clicked ? 1.5 : hovering ? 3.5 : 1.5})`,
            opacity: hovering ? 0.5 : 0.2,
          }}
        />
      </div>
    </div>
  )
}
