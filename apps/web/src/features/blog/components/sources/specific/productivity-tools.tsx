import React from 'react'
import { Battery, BookOpen, Check, Play, Sun, Users, Video } from 'lucide-react'

export const DailyEnergyFlow: React.FC = () => {
  return (
    <div className="my-10 rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h4 className="font-serif font-bold text-slate-700">Flux d'Énergie Circadien</h4>
        <div className="flex gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-1">
            <Sun size={12} /> Journée Idéale
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {/* Morning: Deep Work */}
        <div className="group flex items-stretch gap-4">
          <div className="w-16 pt-2 text-right font-mono text-xs text-slate-400">09:00</div>
          <div className="from-salmon-200 to-salmon-400 relative w-1 rounded-full bg-gradient-to-b">
            <div className="bg-salmon-400 absolute -left-[5px] top-0 h-3 w-3 rounded-full border-2 border-white shadow-sm"></div>
          </div>
          <div className="bg-salmon-50 border-salmon-100 flex-1 rounded-xl border p-4 transition-all group-hover:-translate-y-1 group-hover:shadow-md">
            <div className="flex items-start justify-between">
              <span className="text-salmon-600 mb-1 block text-sm font-bold uppercase tracking-wide">
                Deep Work
              </span>
              <Battery className="text-salmon-400 h-4 w-4" />
            </div>
            <p className="text-sm text-slate-600">
              Création de contenu, écriture, tâches complexes.
            </p>
          </div>
        </div>

        {/* Mid-day: Admin/Calls */}
        <div className="group flex items-stretch gap-4">
          <div className="w-16 pt-2 text-right font-mono text-xs text-slate-400">14:00</div>
          <div className="from-salmon-400 to-skysoft-300 relative w-1 rounded-full bg-gradient-to-b"></div>
          <div className="bg-skysoft-50 border-skysoft-100 flex-1 rounded-xl border p-4 transition-all group-hover:-translate-y-1 group-hover:shadow-md">
            <div className="flex items-start justify-between">
              <span className="text-skysoft-600 mb-1 block text-sm font-bold uppercase tracking-wide">
                Soft Work
              </span>
              <Battery className="text-skysoft-400 h-4 w-4 opacity-70" />
            </div>
            <p className="text-sm text-slate-600">
              Réponses emails, appels coaching, organisation.
            </p>
          </div>
        </div>

        {/* Evening: Review */}
        <div className="group flex items-stretch gap-4">
          <div className="w-16 pt-2 text-right font-mono text-xs text-slate-400">17:00</div>
          <div className="from-skysoft-300 relative w-1 rounded-full bg-gradient-to-b to-slate-200">
            <div className="absolute -left-[5px] bottom-0 h-3 w-3 rounded-full border-2 border-white bg-slate-300 shadow-sm"></div>
          </div>
          <div className="bg-cream-50 border-cream-100 flex-1 rounded-xl border p-4 transition-all group-hover:-translate-y-1 group-hover:shadow-md">
            <div className="flex items-start justify-between">
              <span className="mb-1 block text-sm font-bold uppercase tracking-wide text-slate-500">
                Slow Down
              </span>
              <Battery className="h-4 w-4 text-slate-400 opacity-40" />
            </div>
            <p className="text-sm text-slate-600">
              Journaling, planification du lendemain, lecture.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export const CourseModulePath: React.FC = () => {
  return (
    <div className="my-12">
      <div className="rounded-t-3xl bg-slate-800 p-8 pb-12 text-white">
        <h3 className="font-serif text-2xl font-bold">Formation : Organisation Zen</h3>
        <p className="mt-2 text-sm text-slate-400">Progression du module 2/8</p>
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-slate-700">
          <div className="bg-salmon-400 h-full w-[35%]"></div>
        </div>
      </div>

      <div className="relative z-10 mx-4 -mt-6 rounded-b-3xl border-x border-b border-slate-100 bg-white p-6 shadow-sm">
        <div className="space-y-6">
          {/* Item 1 - Done */}
          <div className="flex items-center gap-4 opacity-50">
            <div className="bg-skysoft-100 text-skysoft-500 flex h-10 w-10 items-center justify-center rounded-full">
              <Check size={20} />
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-slate-700 line-through">Mindset Minimaliste</h5>
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <Video size={12} /> 12 min
              </span>
            </div>
          </div>

          {/* Item 2 - Active */}
          <div className="bg-cream-50 border-cream-200 flex items-center gap-4 rounded-2xl border p-4">
            <div className="bg-salmon-400 shadow-salmon-200 flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg">
              <Play size={16} fill="currentColor" />
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-slate-800">La Méthode des 3 Tâches</h5>
              <span className="text-salmon-500 mt-1 flex items-center gap-1 text-xs font-bold">
                <BookOpen size={12} /> En cours
              </span>
            </div>
            <button className="hover:text-salmon-500 rounded-lg border border-slate-100 bg-white px-3 py-1 text-xs font-bold text-slate-600 shadow-sm">
              Reprendre
            </button>
          </div>

          {/* Item 3 - Locked */}
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-slate-50 text-slate-300">
              <span className="font-mono text-sm">03</span>
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-slate-400">Atelier : Construire son 2ème Cerveau</h5>
              <span className="flex items-center gap-1 text-xs text-slate-300">
                <Users size={12} /> Workshop
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
