import React from 'react'

export const ArticleDivider: React.FC = () => {
  return (
    <div className="my-12 flex items-center justify-center gap-4 opacity-60">
      <div
        className="h-px w-24"
        style={{ background: 'linear-gradient(to right, transparent, var(--blog-salmon))' }}
      />
      <div style={{ color: 'var(--blog-salmon)' }}>✦</div>
      <div
        className="h-px w-24"
        style={{ background: 'linear-gradient(to left, transparent, var(--blog-salmon))' }}
      />
    </div>
  )
}

