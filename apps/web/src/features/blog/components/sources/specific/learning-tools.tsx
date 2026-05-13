import React, { useState } from 'react'
import { ArrowRight, RefreshCw } from 'lucide-react'

export const MindsetFlipper: React.FC = () => {
  return (
    <div className="my-12">
      <h4 className="mb-8 flex items-center justify-center gap-2 text-center font-serif font-bold text-slate-700">
        <RefreshCw size={18} className="text-skysoft-500" /> Reframe Your Mind
      </h4>

      <div className="flex flex-col justify-center gap-6 md:flex-row">
        {/* Card 1 */}
        <div className="perspective-1000 group h-40 w-64 cursor-pointer">
          <div className="transform-style-3d group-hover:rotate-y-180 relative h-full w-full transition-transform duration-500">
            {/* Front (Fixed) */}
            <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-6 text-center shadow-sm">
              <div className="mb-2 text-2xl">🔒</div>
              <p className="font-bold text-slate-600">"Je ne suis pas bon à ça."</p>
              <span className="mt-2 text-[10px] uppercase text-slate-400">Mindset Fixe</span>
            </div>
            {/* Back (Growth) */}
            <div className="backface-hidden rotate-y-180 bg-skysoft-100 border-skysoft-200 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-md">
              <div className="mb-2 text-2xl">🌱</div>
              <p className="text-skysoft-700 font-bold">"Je peux apprendre à le faire."</p>
              <span className="text-skysoft-500 mt-2 text-[10px] uppercase">
                Mindset Croissance
              </span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="perspective-1000 group h-40 w-64 cursor-pointer">
          <div className="transform-style-3d group-hover:rotate-y-180 relative h-full w-full transition-transform duration-500">
            {/* Front (Fixed) */}
            <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-6 text-center shadow-sm">
              <div className="mb-2 text-2xl">😣</div>
              <p className="font-bold text-slate-600">"J'abandonne, c'est trop dur."</p>
              <span className="mt-2 text-[10px] uppercase text-slate-400">Mindset Fixe</span>
            </div>
            {/* Back (Growth) */}
            <div className="backface-hidden rotate-y-180 bg-salmon-100 border-salmon-200 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-md">
              <div className="mb-2 text-2xl">🧗‍♀️</div>
              <p className="text-salmon-600 font-bold">"C'est un challenge intéressant."</p>
              <span className="text-salmon-400 mt-2 text-[10px] uppercase">Mindset Croissance</span>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-slate-400">
        Survolez pour changer de perspective.
      </p>
    </div>
  )
}

export const BenefitSlider: React.FC = () => {
  const [val, setVal] = useState(50)

  return (
    <div className="my-12 rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
      <h4 className="mb-8 text-center font-bold text-slate-700">Visualisez l'impact</h4>

      <div className="relative mx-auto mb-6 h-48 w-full max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
        {/* Chaos Layer (Left) */}
        <div
          className="absolute inset-0 flex items-center justify-center opacity-100"
          style={{ opacity: 1 - val / 100 }}
        >
          <svg viewBox="0 0 100 100" className="h-32 w-32 text-slate-400">
            <path
              d="M10,50 Q30,20 50,50 T90,50 M20,30 Q50,90 80,30"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M10,20 L90,80 M90,20 L10,80"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <span className="absolute bottom-4 text-xs font-bold text-slate-400">Confusion</span>
        </div>

        {/* Clarity Layer (Right) */}
        <div
          className="bg-skysoft-50 absolute inset-0 flex items-center justify-center"
          style={{ opacity: val / 100 }}
        >
          <div className="border-skysoft-400 flex h-24 w-24 items-center justify-center rounded-full border-2">
            <div className="bg-skysoft-200 h-16 w-16 rounded-full"></div>
          </div>
          <span className="text-skysoft-600 absolute bottom-4 text-xs font-bold">
            Clarté Absolue
          </span>
        </div>

        {/* Slider Handle overlay visual */}
        <div
          className="absolute bottom-0 top-0 z-10 w-1 bg-white shadow-xl"
          style={{ left: `${val}%` }}
        >
          <div className="absolute top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-400 shadow-md">
            <ArrowRight size={14} className="rotate-0" />
          </div>
        </div>

        <input
          type="range"
          min="0"
          max="100"
          value={val}
          onChange={e => setVal(Number(e.target.value))}
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="text-center">
        <button className="hover:bg-skysoft-500 rounded-xl bg-slate-800 px-8 py-3 text-sm font-bold text-white shadow-lg transition-colors">
          Je veux passer de gauche à droite
        </button>
      </div>
    </div>
  )
}
