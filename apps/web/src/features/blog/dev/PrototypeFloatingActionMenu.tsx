import React, { useEffect, useState } from 'react'
import { ArrowUp, MessageCircle, Share2 } from 'lucide-react'

/**
 * Prototype audit-only floating action menu.
 *
 * This component is not used by the production blog layout. It is kept so the
 * dev component audit can classify and review the historical prototype without
 * keeping it in the editorial MDX component sources.
 */
interface FloatingActionMenuProps {
  /** Render inside the audit card instead of fixed to the viewport. */
  preview?: boolean
}

export const FloatingActionMenu: React.FC<FloatingActionMenuProps> = ({ preview = false }) => {
  const [visible, setVisible] = useState(preview)

  useEffect(() => {
    if (preview) return

    const toggleVisible = () => {
      const scrolled = document.documentElement.scrollTop
      if (scrolled > 300) setVisible(true)
      else setVisible(false)
    }
    window.addEventListener('scroll', toggleVisible)
    return () => window.removeEventListener('scroll', toggleVisible)
  }, [preview])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div
      className={`${preview ? 'absolute bottom-5 right-5' : 'fixed bottom-8 right-8'} z-40 flex flex-col gap-3 transition-all duration-500 ${visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
    >
      <button className="hover:text-salmon-400 rounded-full border border-slate-50 bg-white p-3 text-slate-400 shadow-md transition-all hover:shadow-lg">
        <Share2 size={20} />
      </button>
      <button className="hover:text-skysoft-400 rounded-full border border-slate-50 bg-white p-3 text-slate-400 shadow-md transition-all hover:shadow-lg">
        <MessageCircle size={20} />
      </button>
      <button
        onClick={scrollToTop}
        className="hover:bg-salmon-400 rounded-full bg-slate-800 p-3 text-white shadow-lg transition-all"
      >
        <ArrowUp size={20} />
      </button>
    </div>
  )
}
