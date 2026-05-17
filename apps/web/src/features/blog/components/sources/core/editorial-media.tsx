import React, { useState } from 'react'
import { CheckCheck, Copy } from 'lucide-react'

export const SoftCodeBlock: React.FC<{ code: string; language: string }> = ({ code, language }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="my-8 overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 text-slate-200 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-700 bg-slate-900/50 px-4 py-2">
        <div className="flex gap-2">
          <div className="bg-salmon-400 h-3 w-3 rounded-full" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="bg-skysoft-400 h-3 w-3 rounded-full" />
        </div>
        <div className="font-mono text-xs uppercase text-slate-500">{language}</div>
        <button onClick={handleCopy} className="text-slate-400 transition-colors hover:text-white">
          {copied ? <CheckCheck size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}
