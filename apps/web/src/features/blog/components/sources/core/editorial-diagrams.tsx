import React, { useEffect, useRef } from 'react'

declare global {
  interface Window {
    mermaid: any
  }
}

export const MermaidDiagram: React.FC<{ chart: string; title?: string }> = ({ chart, title }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current && window.mermaid) {
      window.mermaid.run({
        nodes: [ref.current],
      })
    }
  }, [chart])

  return (
    <div className="my-10 overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
      {title && <h4 className="mb-4 text-center font-serif font-bold text-slate-700">{title}</h4>}
      <div className="mermaid flex justify-center" ref={ref}>
        {chart}
      </div>
    </div>
  )
}
