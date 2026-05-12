import React, { useState } from 'react'
import {
  Calendar,
  Check,
  Filter,
  Flag,
  Mountain,
  Play,
  Target,
  Trash2,
  UserCheck,
} from 'lucide-react'

export const ImpactEffortPlot: React.FC = () => {
  const [dots, setDots] = useState<{ x: number; y: number; id: number }[]>([])

  const addDot = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setDots([...dots, { x, y, id: Date.now() }])
  }

  return (
    <div className="my-12 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="flex items-center gap-2 font-bold text-slate-700">
          <Target size={18} className="text-skysoft-500" /> Matrice Impact / Effort
        </h4>
        <button
          onClick={() => setDots([])}
          className="text-salmon-400 text-xs font-bold hover:underline"
        >
          Réinitialiser
        </button>
      </div>

      <div
        className="relative aspect-square w-full cursor-crosshair overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
        onClick={addDot}
      >
        <div className="absolute bottom-0 left-0 z-0 h-px w-full bg-slate-300" />
        <div className="absolute bottom-0 left-0 z-0 h-full w-px bg-slate-300" />

        <span className="absolute bottom-2 right-4 text-[10px] font-bold uppercase text-slate-400">
          Effort →
        </span>
        <span className="writing-vertical absolute left-2 top-4 rotate-180 text-[10px] font-bold uppercase text-slate-400">
          Impact →
        </span>

        <div className="pointer-events-none absolute left-0 top-0 flex h-1/2 w-1/2 items-center justify-center border-b border-r border-dashed border-slate-200 bg-green-50/50">
          <span className="text-lg font-bold text-green-300 opacity-50">Quick Wins</span>
        </div>
        <div className="pointer-events-none absolute right-0 top-0 flex h-1/2 w-1/2 items-center justify-center border-b border-dashed border-slate-200 bg-blue-50/50">
          <span className="text-lg font-bold text-blue-300 opacity-50">Projets</span>
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 flex h-1/2 w-1/2 items-center justify-center border-r border-dashed border-slate-200 bg-yellow-50/50">
          <span className="text-lg font-bold text-yellow-300 opacity-50">Fillers</span>
        </div>
        <div className="pointer-events-none absolute bottom-0 right-0 flex h-1/2 w-1/2 items-center justify-center bg-red-50/50">
          <span className="text-lg font-bold text-red-300 opacity-50">Ingrats</span>
        </div>

        {dots.map(dot => (
          <div
            key={dot.id}
            className="animate-scale-in absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-800 shadow-md"
            style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
          />
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">Cliquez pour placer vos tâches.</p>
    </div>
  )
}

export const MicroStepLadder: React.FC = () => {
  const [step, setStep] = useState(0)
  const steps = [
    'Ouvrir le document',
    'Écrire le titre',
    'Rédiger une phrase moche',
    'Relire et sourire',
  ]

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-2 flex items-center gap-2 font-serif font-bold text-slate-700">
        <Mountain size={18} className="text-salmon-400" /> L'Échelle Micro-Action
      </h4>
      <p className="mb-8 max-w-xs text-center text-xs text-slate-400">
        Ne regardez pas le sommet. Regardez juste la prochaine marche.
      </p>

      <div className="flex w-64 flex-col-reverse gap-2">
        <div
          className={`rounded-t-xl border-2 border-dashed p-4 text-center ${
            step >= steps.length
              ? 'border-salmon-300 bg-salmon-100 text-salmon-600'
              : 'border-slate-200 bg-slate-50 text-slate-400'
          }`}
        >
          <Flag className="mx-auto mb-1" size={20} />
          <span className="text-xs font-bold uppercase">Article Terminé</span>
        </div>

        {steps
          .map((label, i) => {
            const isActive = step === i
            const isDone = step > i

            return (
              <div
                key={i}
                onClick={() => (step === i ? setStep(current => current + 1) : null)}
                className={`rounded-lg border-b-4 p-3 text-center text-sm font-medium transition-all duration-300 ${
                  isDone
                    ? 'border-green-200 bg-green-100 text-green-700'
                    : isActive
                      ? 'border-salmon-400 z-10 scale-105 cursor-pointer bg-white text-slate-800 shadow-lg'
                      : 'border-slate-200 bg-slate-100 text-slate-400 opacity-60'
                }`}
              >
                {isDone ? <Check className="mx-auto" size={16} /> : label}
              </div>
            )
          })
          .reverse()}
      </div>

      {step < steps.length && (
        <p className="text-salmon-500 mt-6 animate-bounce text-xs font-bold">
          Cliquez sur l'étape active pour monter !
        </p>
      )}
    </div>
  )
}

export const DecisionFunnel: React.FC = () => {
  const [state, setState] = useState<'input' | 'urgent' | 'important' | 'result'>('input')
  const [answers, setAnswers] = useState({ urgent: false, important: false })

  const reset = () => {
    setState('input')
    setAnswers({ urgent: false, important: false })
  }

  const getResult = () => {
    if (answers.urgent && answers.important)
      return { text: 'Faire maintenant', icon: <Play />, color: 'bg-red-100 text-red-600' }
    if (!answers.urgent && answers.important)
      return { text: 'Planifier', icon: <Calendar />, color: 'bg-blue-100 text-blue-600' }
    if (answers.urgent && !answers.important)
      return { text: 'Déléguer', icon: <UserCheck />, color: 'bg-yellow-100 text-yellow-600' }
    return { text: 'Éliminer', icon: <Trash2 />, color: 'bg-slate-200 text-slate-500' }
  }

  const result = getResult()

  return (
    <div className="relative mx-auto my-10 max-w-md overflow-hidden rounded-3xl bg-slate-800 p-8 text-center text-white">
      <div className="bg-skysoft-500 absolute right-0 top-0 h-32 w-32 rounded-full opacity-20 blur-3xl" />

      <h4 className="relative z-10 mb-6 flex items-center justify-center gap-2 font-bold">
        <Filter size={18} /> Entonnoir Décisionnel
      </h4>

      <div className="relative z-10 flex min-h-[12rem] items-center justify-center">
        {state === 'input' && (
          <div className="animate-fade-in w-full">
            <p className="mb-4 text-slate-300">J'ai une nouvelle tâche...</p>
            <button
              onClick={() => setState('urgent')}
              className="hover:bg-skysoft-100 w-full rounded-xl bg-white py-3 font-bold text-slate-800 transition-colors"
            >
              Traiter la tâche
            </button>
          </div>
        )}

        {state === 'urgent' && (
          <div className="animate-slide-in w-full">
            <p className="mb-6 font-serif text-xl">
              Est-ce <span className="text-salmon-300">Urgent</span> ?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => {
                  setAnswers({ ...answers, urgent: true })
                  setState('important')
                }}
                className="bg-salmon-400 rounded-lg px-6 py-2 font-bold"
              >
                Oui
              </button>
              <button
                onClick={() => {
                  setAnswers({ ...answers, urgent: false })
                  setState('important')
                }}
                className="rounded-lg bg-slate-700 px-6 py-2 font-bold"
              >
                Non
              </button>
            </div>
          </div>
        )}

        {state === 'important' && (
          <div className="animate-slide-in w-full">
            <p className="mb-6 font-serif text-xl">
              Est-ce <span className="text-skysoft-300">Important</span> ?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => {
                  setAnswers({ ...answers, important: true })
                  setState('result')
                }}
                className="bg-skysoft-400 rounded-lg px-6 py-2 font-bold text-slate-900"
              >
                Oui
              </button>
              <button
                onClick={() => {
                  setAnswers({ ...answers, important: false })
                  setState('result')
                }}
                className="rounded-lg bg-slate-700 px-6 py-2 font-bold"
              >
                Non
              </button>
            </div>
          </div>
        )}

        {state === 'result' && (
          <div className="animate-scale-in w-full">
            <div
              className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full shadow-lg shadow-white/10 ${result.color}`}
            >
              {result.icon}
            </div>
            <h3 className="mb-6 text-2xl font-bold">{result.text}</h3>
            <button onClick={reset} className="text-xs text-slate-400 underline hover:text-white">
              Nouvelle tâche
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
