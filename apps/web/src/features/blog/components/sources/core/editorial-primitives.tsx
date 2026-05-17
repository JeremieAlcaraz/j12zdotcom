import React from 'react'
import { ExternalLink } from 'lucide-react'

export const SoftBadge: React.FC<{ children: React.ReactNode; color?: 'salmon' | 'sky' }> = ({
  children,
  color = 'salmon',
}) => {
  const style =
    color === 'salmon'
      ? {
          backgroundColor: 'var(--blog-salmon-bg)',
          color: 'var(--blog-salmon)',
          border: '1px solid var(--blog-salmon-border)',
        }
      : {
          backgroundColor: 'var(--blog-sky-bg)',
          color: 'var(--blog-sky)',
          border: '1px solid var(--blog-sky-border)',
        }

  return (
    <span
      style={style}
      className="mx-1 inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide transition-transform hover:scale-105"
    >
      {children}
    </span>
  )
}

export const InteractiveHighlight: React.FC<{ children: React.ReactNode; tooltip: string }> = ({
  children,
  tooltip,
}) => {
  return (
    <span
      className="group relative inline rounded-md box-decoration-clone px-1 font-semibold transition-colors duration-300"
      style={{
        color: 'var(--blog-text)',
        backgroundColor: 'var(--blog-salmon-bg)',
        boxShadow: 'inset 0 -0.18em 0 var(--blog-salmon-border)',
      }}
    >
      <span className="relative z-10">{children}</span>
      <span className="absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-3 py-1 text-xs text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {tooltip}
        <svg
          className="absolute left-0 top-full h-2 w-full text-slate-800"
          x="0px"
          y="0px"
          viewBox="0 0 255 255"
        >
          <polygon className="fill-current" points="0,0 127.5,127.5 255,0" />
        </svg>
      </span>
    </span>
  )
}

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
