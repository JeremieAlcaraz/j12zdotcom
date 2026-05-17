import React from 'react'
import { ExternalLink } from 'lucide-react'

export const SoftBadge: React.FC<{ children: React.ReactNode; color?: 'salmon' | 'sky' }> = ({
  children,
  color = 'salmon',
}) => {
  const style =
    color === 'salmon'
      ? {
          backgroundColor: 'var(--blog-salmon-bg, rgba(255, 154, 162, 0.14))',
          color: 'var(--blog-salmon, #FF9AA2)',
          border: '1px solid var(--blog-salmon-border, rgba(255, 154, 162, 0.30))',
        }
      : {
          backgroundColor: 'var(--blog-sky-bg, rgba(125, 211, 252, 0.14))',
          color: 'var(--blog-sky, #7DD3FC)',
          border: '1px solid var(--blog-sky-border, rgba(125, 211, 252, 0.30))',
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
        color: 'var(--blog-text, currentColor)',
        backgroundColor: 'var(--blog-salmon-bg, rgba(255, 154, 162, 0.14))',
        boxShadow: 'inset 0 -0.18em 0 var(--blog-salmon-border, rgba(255, 154, 162, 0.30))',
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

export const TooltipTerm: React.FC<{
  term: string
  definition: string
  align?: 'left' | 'center' | 'right'
  side?: 'top' | 'bottom'
}> = ({
  term,
  definition,
  align = 'center',
  side = 'top',
}) => {
  const sideClass = side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'
  return (
    <span className="group relative cursor-pointer border-b border-dashed transition-colors"
      style={{ borderColor: 'var(--blog-sky, #7DD3FC)', color: 'var(--blog-text, rgb(51 65 85))' }}>
      {term}
      <span
        className={`invisible absolute left-1/2 z-50 block min-w-40 max-w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 whitespace-normal rounded-xl border border-slate-100 bg-white p-3 text-xs text-slate-500 opacity-0 shadow-xl transition-all duration-300 group-hover:visible group-hover:opacity-100 ${sideClass}`}
        style={{ textAlign: align }}
      >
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
      className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors hover:brightness-95"
      style={{ backgroundColor: 'var(--blog-sky-bg, #E0F2FE)', color: 'var(--blog-sky, #0284C7)' }}
    >
      {children}
      <ExternalLink size={14} />
    </a>
  )
}

export {
  ContentStrong,
  ContentEmphasis,
  ContentTerm,
  ContentHeading,
  ContentParagraph,
  ContentText,
} from './typography'
