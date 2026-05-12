import React, { useState } from 'react'
import { Archive, CheckSquare, Hammer } from 'lucide-react'

export const FoundationBricks: React.FC = () => {
  const [stack, setStack] = useState<number[]>([])
  const values = ['Liberté', 'Créativité', 'Douceur', 'Impact']

  const addBrick = () => {
    if (stack.length < 4) setStack([...stack, stack.length])
  }

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-6 flex items-center gap-2 font-serif font-bold text-slate-700">
        <Hammer size={18} className="text-salmon-400" /> Les Fondations
      </h4>

      <div className="relative flex h-48 w-64 flex-col-reverse items-center justify-start border-b-4 border-slate-200">
        {stack.map(i => (
          <div
            key={i}
            className="animate-bounce-short from-cream-100 mb-1 flex h-10 items-center justify-center rounded-md border border-slate-100 bg-gradient-to-r to-white text-sm font-bold text-slate-500 shadow-sm"
            style={{ width: `${100 - i * 10}%` }}
          >
            {values[i]}
          </div>
        ))}
        {stack.length === 0 && (
          <span className="mb-4 text-xs text-slate-300">Cliquez pour bâtir</span>
        )}
      </div>

      <button
        onClick={addBrick}
        disabled={stack.length >= 4}
        className="hover:bg-salmon-400 mt-6 rounded-full bg-slate-800 px-6 py-2 text-xs font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      >
        Poser une pierre
      </button>
    </div>
  )
}

export const ToolboxTray: React.FC = () => {
  return (
    <div className="my-10 rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
      <h4 className="mb-6 text-center font-serif font-bold text-slate-700">Ma Boîte à Outils</h4>
      <div className="grid grid-cols-3 gap-4">
        {[
          { name: 'Notion', icon: 'N', color: 'bg-slate-100 text-slate-600' },
          { name: 'Canva', icon: 'C', color: 'bg-skysoft-100 text-skysoft-600' },
          { name: 'Mail', icon: 'M', color: 'bg-salmon-100 text-salmon-500' },
          { name: 'Stripe', icon: 'S', color: 'bg-indigo-100 text-indigo-500' },
          { name: 'Zoom', icon: 'Z', color: 'bg-blue-100 text-blue-500' },
          { name: 'Cal', icon: 'Cal', color: 'bg-cream-200 text-slate-600' },
        ].map((tool, i) => (
          <div
            key={i}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-slate-50 bg-white transition-all hover:-translate-y-1 hover:shadow-md"
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg font-serif font-bold ${tool.color}`}
            >
              {tool.icon}
            </div>
            <span className="text-[10px] font-bold uppercase text-slate-400">{tool.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export const ArchiveDrawer: React.FC = () => {
  const [open, setOpen] = useState(false)

  return (
    <div className="mx-auto my-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-slate-50 p-6">
      <h4 className="mb-4 flex items-center gap-2 font-bold text-slate-700">
        <Archive size={18} /> Contenu Evergreen
      </h4>

      <div className="relative">
        <div
          onClick={() => setOpen(!open)}
          className="hover:border-salmon-200 relative z-20 flex h-12 cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white px-4 shadow-sm transition-colors"
        >
          <span className="text-sm font-medium text-slate-600">Tiroir à Idées</span>
          <div className="h-1 w-8 rounded-full bg-slate-200" />
        </div>

        <div
          className={`mx-2 overflow-hidden rounded-b-lg border-x border-b border-slate-100 bg-white/80 transition-all duration-500 ease-in-out ${open ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}
        >
          <div className="space-y-2 p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="bg-salmon-300 h-2 w-2 rounded-full" />
              Article : Le Minimalisme (2022)
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="bg-skysoft-300 h-2 w-2 rounded-full" />
              Podcast : Slow Life (2023)
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="bg-cream-300 h-2 w-2 rounded-full" />
              Post : Organisation (2021)
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export const MaintenanceLog: React.FC = () => {
  const [tasks, setTasks] = useState([
    { id: 1, text: 'CEO Day (Finance)', done: true },
    { id: 2, text: 'Nettoyage Notion', done: false },
    { id: 3, text: 'Répondre aux avis', done: false },
  ])

  const toggle = (id: number) => {
    setTasks(tasks.map(task => (task.id === id ? { ...task, done: !task.done } : task)))
  }

  return (
    <div className="relative my-10 rounded-xl border-2 border-slate-800 bg-white p-6 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)]">
      <div className="absolute -top-3 left-6 bg-white px-2 text-sm font-bold text-slate-800">
        MAINTENANCE
      </div>
      <div className="mt-2 space-y-3">
        {tasks.map(task => (
          <div
            key={task.id}
            onClick={() => toggle(task.id)}
            className="group flex cursor-pointer items-center gap-3"
          >
            <div
              className={`flex h-5 w-5 items-center justify-center rounded border-2 border-slate-400 ${
                task.done
                  ? 'border-slate-800 bg-slate-800 text-white'
                  : 'group-hover:border-salmon-400'
              }`}
            >
              {task.done && <CheckSquare size={12} />}
            </div>
            <span
              className={`text-sm ${task.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}
            >
              {task.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
