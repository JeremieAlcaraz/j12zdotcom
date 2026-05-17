import React, { useState } from 'react'
import { CheckCheck, Copy } from 'lucide-react'

export const ArticleCopyBlock: React.FC<{
  content: string
  format?: string
  title?: string
  copyLabel?: string
  align?: 'left' | 'center' | 'right'
}> = ({ content, format = 'txt', title, copyLabel = 'Copier', align = 'left' }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <figure className="not-prose my-8 overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 text-left text-slate-200 shadow-xl">
      <figcaption className="flex items-center justify-between gap-4 border-b border-slate-700 bg-slate-900/50 px-4 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 gap-2" aria-hidden="true">
            <div className="bg-salmon-400 h-3 w-3 rounded-full" />
            <div className="h-3 w-3 rounded-full bg-yellow-400" />
            <div className="bg-skysoft-400 h-3 w-3 rounded-full" />
          </div>
          {title && <span className="truncate text-xs font-semibold text-slate-300">{title}</span>}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-mono text-xs uppercase text-slate-500">{format}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            aria-label={copied ? 'Contenu copié' : copyLabel}
          >
            {copied ? <CheckCheck size={16} /> : <Copy size={16} />}
            <span className="hidden sm:inline">{copied ? 'Copié' : copyLabel}</span>
          </button>
        </div>
      </figcaption>
      <pre className="overflow-x-auto whitespace-pre-wrap p-4 font-mono text-sm leading-relaxed" style={{ textAlign: align }}>
        <code>{content}</code>
      </pre>
    </figure>
  )
}
