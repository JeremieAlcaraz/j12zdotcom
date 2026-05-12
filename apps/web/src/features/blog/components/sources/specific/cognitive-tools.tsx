import React, { useState } from 'react'
import { Check, GitGraph, Scissors, Search, X } from 'lucide-react'

export const SalamiSlicer: React.FC = () => {
  const [slices, setSlices] = useState(1)

  return (
    <div className="my-12 rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
      <h4 className="mb-2 flex items-center justify-center gap-2 font-bold text-slate-700">
        <Scissors size={18} className="text-salmon-400" /> Salami Slicer
      </h4>
      <p className="mb-8 text-xs text-slate-400">Un gros projet est indigeste. Découpez-le.</p>

      <div className="border-salmon-50 bg-salmon-100 mx-auto mb-8 flex h-16 w-full max-w-md overflow-hidden rounded-full border-4">
        {Array.from({ length: slices }).map((_, i) => (
          <div
            key={i}
            className="group relative flex flex-1 items-center justify-center border-r-2 border-white/50 last:border-r-0"
          >
            <span className="text-salmon-600 text-[10px] font-bold opacity-0 transition-opacity group-hover:opacity-100">
              Tranche {i + 1}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4">
        <span className="text-xs font-bold text-slate-400">1 Gros morceau</span>
        <input
          type="range"
          min="1"
          max="10"
          value={slices}
          onChange={e => setSlices(Number(e.target.value))}
          className="accent-salmon-400 h-2 w-48 cursor-pointer appearance-none rounded-lg bg-slate-200"
        />
        <span className="text-xs font-bold text-slate-400">10 Bouchées</span>
      </div>
    </div>
  )
}

export const FiveWhysExcavator: React.FC = () => {
  const [depth, setDepth] = useState(0)

  return (
    <div className="bg-cream-100 relative my-10 min-h-[400px] rounded-3xl border border-white p-8 shadow-sm">
      <h4 className="mb-6 flex items-center gap-2 font-bold text-slate-700">
        <Search size={18} className="text-slate-400" /> Foreuse des "Pourquoi"
      </h4>

      <div className="perspective-1000 relative mx-auto h-64 w-full max-w-sm">
        {[0, 1, 2, 3, 4].map(i => (
          <div
            key={i}
            onClick={() => setDepth(i + 1)}
            className={`absolute inset-0 flex cursor-pointer items-center justify-center rounded-2xl border-2 shadow-lg transition-all duration-500 ease-in-out hover:-translate-y-2 ${depth > i ? 'pointer-events-none translate-y-20 opacity-0' : 'opacity-100'}`}
            style={{
              zIndex: 5 - i,
              backgroundColor:
                i === 0
                  ? '#fff'
                  : i === 1
                    ? '#E6F7FF'
                    : i === 2
                      ? '#FFDAC1'
                      : i === 3
                        ? '#FFB7B2'
                        : '#FF9AA2',
              borderColor: 'white',
              transform: `scale(${1 - i * 0.05}) translateY(${i * 10}px)`,
            }}
          >
            <div className="p-4 text-center">
              <span className="font-serif text-lg font-bold text-slate-700">Pourquoi ?</span>
              <p className="mt-2 text-xs text-slate-500">Cliquez pour creuser ({i + 1}/5)</p>
            </div>
          </div>
        ))}

        <div className="absolute inset-0 z-0 mt-10 flex scale-75 items-center justify-center">
          <div className="animate-pulse rounded-full bg-slate-800 p-6 text-center text-white shadow-inner">
            <span className="text-2xl">💎</span>
            <p className="mt-2 text-xs font-bold uppercase tracking-widest">Cause Racine</p>
          </div>
        </div>
      </div>

      {depth > 0 && (
        <button
          onClick={() => setDepth(0)}
          className="absolute bottom-4 right-4 text-xs text-slate-400 underline hover:text-slate-600"
        >
          Reboucher le trou
        </button>
      )}
    </div>
  )
}

export const DecisionTree: React.FC = () => {
  const [step, setStep] = useState(0)
  const reset = () => setStep(0)

  return (
    <div className="my-10 flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
      <h4 className="mb-6 flex items-center gap-2 font-serif font-bold text-slate-700">
        <GitGraph size={18} /> Arbre de Décision
      </h4>

      {step === 0 && (
        <div className="animate-fade-in">
          <p className="mb-6 text-lg font-medium text-slate-800">
            Le projet est-il aligné avec mes valeurs ?
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setStep(1)}
              className="rounded-full bg-green-100 px-6 py-2 font-bold text-green-700 hover:bg-green-200"
            >
              Oui
            </button>
            <button
              onClick={() => setStep(2)}
              className="rounded-full bg-red-100 px-6 py-2 font-bold text-red-700 hover:bg-red-200"
            >
              Non
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="animate-fade-in">
          <div className="mx-auto mb-4 h-8 w-0.5 bg-green-200" />
          <p className="mb-6 text-lg font-medium text-slate-800">
            Est-il rentable (financièrement ou émotionnellement) ?
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setStep(3)}
              className="rounded-full bg-green-100 px-6 py-2 font-bold text-green-700 hover:bg-green-200"
            >
              Oui
            </button>
            <button
              onClick={() => setStep(4)}
              className="rounded-full bg-red-100 px-6 py-2 font-bold text-red-700 hover:bg-red-200"
            >
              Non
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-fade-in">
          <div className="mx-auto mb-4 h-8 w-0.5 bg-red-200" />
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
            <X size={32} className="text-red-400" />
          </div>
          <p className="font-bold text-slate-700">Refusez poliment.</p>
          <button onClick={reset} className="mt-6 text-xs text-slate-400 underline">
            Recommencer
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="animate-fade-in">
          <div className="mx-auto mb-4 h-8 w-0.5 bg-green-200" />
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
            <Check size={32} className="text-green-500" />
          </div>
          <p className="font-bold text-slate-700">C'est un grand OUI !</p>
          <button onClick={reset} className="mt-6 text-xs text-slate-400 underline">
            Recommencer
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="animate-fade-in">
          <div className="mx-auto mb-4 h-8 w-0.5 bg-red-200" />
          <p className="mb-2 font-bold text-slate-700">C'est du bénévolat non-aligné.</p>
          <p className="text-sm text-slate-500">
            Ne le faites que pour rendre service à un ami proche.
          </p>
          <button onClick={reset} className="mt-6 text-xs text-slate-400 underline">
            Recommencer
          </button>
        </div>
      )}
    </div>
  )
}
