import { useEffect, useState } from 'react'

export default function ReadingProgressBar() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function handleScroll() {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
      if (docHeight <= 0) return
      setProgress(Math.min(100, (scrollTop / docHeight) * 100))
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div
      role="progressbar"
      aria-label="Progression de lecture"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 50,
        height: '3px',
        width: `${progress}%`,
        background:
          'linear-gradient(to right, var(--color-primary), color-mix(in oklch, var(--color-primary) 80%, transparent), var(--color-secondary))',
        borderRadius: '0 9999px 9999px 0',
        transition: 'width 100ms linear',
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
        },
      } as React.CSSProperties}
    />
  )
}
