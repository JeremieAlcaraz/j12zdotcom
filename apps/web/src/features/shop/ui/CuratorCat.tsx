import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

export interface CuratorCatHandle {
  showMessage: (msg: string, durationMs?: number) => void
  clearMessage: () => void
}

export const CuratorCat = forwardRef<CuratorCatHandle>(function CuratorCat(_props, ref) {
  const catRef = useRef<HTMLDivElement>(null)
  const centerRef = useRef({ x: 0, y: 0 })
  const pointerRef = useRef({ x: 0, y: 0 })
  const frameRef = useRef<number | null>(null)
  const messageTimerRef = useRef<number | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [trackingEnabled, setTrackingEnabled] = useState(false)
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 })

  const clearMessage = () => {
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current)
      messageTimerRef.current = null
    }
    setMessage(null)
  }

  const showMessage = (msg: string, durationMs = 0) => {
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current)
      messageTimerRef.current = null
    }
    setMessage(msg)
    if (durationMs > 0) {
      messageTimerRef.current = window.setTimeout(() => {
        setMessage(null)
        messageTimerRef.current = null
      }, durationMs)
    }
  }

  useImperativeHandle(
    ref,
    () => ({
      showMessage,
      clearMessage,
    }),
    []
  )

  useEffect(() => {
    const mqFine = window.matchMedia('(pointer: fine) and (hover: hover)')
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setTrackingEnabled(mqFine.matches && !mqReduce.matches)
    }
    update()
    mqFine.addEventListener('change', update)
    mqReduce.addEventListener('change', update)
    return () => {
      mqFine.removeEventListener('change', update)
      mqReduce.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    if (!trackingEnabled) return

    const updateCenter = () => {
      if (!catRef.current) return
      const catRect = catRef.current.getBoundingClientRect()
      centerRef.current = {
        x: catRect.left + catRect.width / 2,
        y: catRect.top + catRect.height / 2,
      }
    }

    const scheduleEyeUpdate = () => {
      if (frameRef.current !== null) return
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = null
        const cx = centerRef.current.x
        const cy = centerRef.current.y
        const px = pointerRef.current.x
        const py = pointerRef.current.y
        const angle = Math.atan2(py - cy, px - cx)
        const distance = Math.min(3, Math.hypot(px - cx, py - cy) / 20)
        setEyeOffset({ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance })
      })
    }

    const handleMouseMove = (event: MouseEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY }
      scheduleEyeUpdate()
    }

    updateCenter()
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('resize', updateCenter)
    window.addEventListener('scroll', updateCenter, true)

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current)
        frameRef.current = null
      }
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', updateCenter)
      window.removeEventListener('scroll', updateCenter, true)
      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current)
        messageTimerRef.current = null
      }
    }
  }, [trackingEnabled])

  return (
    <div className="fixed bottom-[calc(2rem+var(--site-tabs-space,0px))] right-8 z-40 pointer-events-none" ref={catRef}>
      <div className="relative">
        {message && (
          <div className="cat-bubble absolute bottom-full right-0 mb-4 w-48 rounded-2xl rounded-br-none border border-indigo-50 bg-white p-4 shadow-xl">
            <p className="text-sm font-medium text-gray-700">{message}</p>
          </div>
        )}

        <svg
          className="cat-float"
          width="80"
          height="80"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="50" cy="60" r="35" fill="#F3F4F6" stroke="#E5E7EB" strokeWidth="2" />
          <path
            d="M25 35 L15 15 L40 28 Z"
            fill="#F3F4F6"
            stroke="#E5E7EB"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M75 35 L85 15 L60 28 Z"
            fill="#F3F4F6"
            stroke="#E5E7EB"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          <g>
            <circle cx="38" cy="55" r="5" fill="#FFFFFF" stroke="#D1D5DB" />
            <circle
              cx="38"
              cy="55"
              r="2"
              fill="#1F2937"
              style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)` }}
            />
            <circle cx="62" cy="55" r="5" fill="#FFFFFF" stroke="#D1D5DB" />
            <circle
              cx="62"
              cy="55"
              r="2"
              fill="#1F2937"
              style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)` }}
            />
          </g>

          <path d="M48 65 Q50 67 52 65" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />
          <path d="M50 62 L50 65" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />

          <circle cx="30" cy="65" r="3" fill="#FECACA" opacity="0.5" />
          <circle cx="70" cy="65" r="3" fill="#FECACA" opacity="0.5" />
        </svg>
      </div>
    </div>
  )
})
