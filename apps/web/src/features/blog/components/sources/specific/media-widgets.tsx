import React, { useState } from 'react'
import { Pause, Play } from 'lucide-react'

export const AudioSnippet: React.FC<{ title: string; duration: string }> = ({
  title,
  duration,
}) => {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="mx-auto my-6 flex w-full max-w-md items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <button
        onClick={() => setPlaying(!playing)}
        className="bg-salmon-300 shadow-salmon-200/50 hover:bg-salmon-400 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-colors"
      >
        {playing ? (
          <Pause size={20} fill="currentColor" />
        ) : (
          <Play size={20} fill="currentColor" className="ml-1" />
        )}
      </button>
      <div className="flex-1">
        <div className="text-salmon-400 text-xs font-bold uppercase tracking-wider">
          Écouter l'extrait
        </div>
        <div className="font-serif italic text-slate-700">{title}</div>
      </div>
      <div className="font-mono text-xs text-slate-400">{duration}</div>
    </div>
  )
}

