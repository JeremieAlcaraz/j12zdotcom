import { useEffect, useState } from 'react'

export type StatBarProps = {
  label: string
  value: number
  color: string
  delay?: number
}

export const StatBar = ({ label, value, color, delay = 0 }: StatBarProps) => {
  const [animatedWidth, setAnimatedWidth] = useState('0%')

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setAnimatedWidth(`${value}%`)
    }, delay * 1000)
    return () => window.clearTimeout(timeout)
  }, [delay, value])

  return (
    <div className="mb-4">
      <div className="mb-1 flex justify-between">
        <span className="text-xs font-semibold tracking-wider text-gray-500 uppercase">{label}</span>
        <span className="text-xs font-bold text-gray-700">{value}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          style={{ width: animatedWidth }}
          className={`h-full rounded-full transition-[width] duration-1000 ease-out ${color}`}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}
