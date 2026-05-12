import React from 'react'
import { ExternalLink } from 'lucide-react'

export const TooltipTerm: React.FC<{ term: string; definition: string }> = ({
  term,
  definition,
}) => {
  return (
    <span className="border-skysoft-400 hover:text-skysoft-500 group relative cursor-pointer border-b border-dashed text-slate-700 transition-colors">
      {term}
      <span className="invisible absolute bottom-full left-1/2 z-50 mb-2 block w-48 -translate-x-1/2 rounded-xl border border-slate-100 bg-white p-3 text-center text-xs text-slate-500 opacity-0 shadow-xl transition-all duration-300 group-hover:visible group-hover:opacity-100">
        {definition}
      </span>
    </span>
  )
}

export const SoftLinkButton: React.FC<{ href: string; children: React.ReactNode }> = ({
  href,
  children,
}) => {
  return (
    <a
      href={href}
      className="bg-skysoft-100 text-skysoft-500 hover:bg-skysoft-200 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors"
    >
      {children}
      <ExternalLink size={14} />
    </a>
  )
}
