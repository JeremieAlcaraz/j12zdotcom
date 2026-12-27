import React, { useState } from 'react'
import { CheckCheck, Copy } from 'lucide-react'

const copyTextToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    textarea.style.pointerEvents = 'none'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  }
}

export const ArticleCopyBlock: React.FC<{
  content: string
  format?: string
  title?: string
  copyLabel?: string
  align?: 'left' | 'center' | 'right'
}> = ({ content, format = 'txt', title, copyLabel = 'Copier', align = 'left' }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const didCopy = await copyTextToClipboard(content)
    if (!didCopy) return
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

export const ArticleCopySnippet: React.FC<{
  content: string
  label?: string
  title?: string
  helper?: string
  copyLabel?: string
}> = ({ content, label = 'À copier', title, helper, copyLabel = 'Copier' }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const didCopy = await copyTextToClipboard(content)
    if (!didCopy) return
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <aside
      className="not-prose my-8 rounded-[1.5rem] p-5 md:p-6"
      style={{
        backgroundColor: 'var(--blog-card-bg)',
        border: '1px solid var(--blog-sky-border)',
        boxShadow: '0 16px 48px -40px rgba(45,35,55,0.34)',
      }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p
            className="m-0 text-[0.66rem] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: 'var(--blog-sky-ink)' }}
          >
            {label}
          </p>
          {title && (
            <h3 className="m-0 mt-1 font-serif text-[1.1rem] leading-tight" style={{ color: 'var(--blog-text)' }}>
              {title}
            </h3>
          )}
          {helper && (
            <p className="m-0 mt-2 text-sm leading-6" style={{ color: 'var(--blog-text-muted)' }}>
              {helper}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold no-underline transition-colors hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-offset-2"
          style={{
            backgroundColor: 'var(--blog-sky-bg)',
            color: 'var(--blog-sky-ink)',
            fontFamily: 'Nunito, Inter, sans-serif',
          }}
          aria-label={copied ? 'Contenu copié' : copyLabel}
        >
          {copied ? <CheckCheck size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? 'Copié' : copyLabel}
        </button>
      </div>
      <div
        className="mt-4 overflow-x-auto rounded-2xl px-4 py-3 text-sm leading-6"
        style={{
          backgroundColor: 'var(--blog-card-bg-subtle)',
          border: '1px solid var(--blog-card-border)',
          color: 'var(--blog-text)',
          fontFamily: 'Nunito, Inter, sans-serif',
        }}
      >
        {content}
      </div>
    </aside>
  )
}
