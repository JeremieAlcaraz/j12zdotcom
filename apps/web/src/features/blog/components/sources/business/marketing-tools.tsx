import React, { useState } from 'react'
import { Coffee, Gift, Heart, MessageCircle, Star, User } from 'lucide-react'

export const ContentCooker: React.FC = () => {
  const [ingredients, setIngredients] = useState<string[]>([])

  const add = (item: string) => {
    if (ingredients.length < 5) setIngredients([...ingredients, item])
  }

  return (
    <div className="bg-cream-100 my-10 rounded-3xl border border-white p-8 text-center shadow-sm">
      <h4 className="mb-6 flex items-center justify-center gap-2 font-bold text-slate-700">
        <Coffee size={18} /> Cuisine de Contenu
      </h4>

      <div className="mb-8 flex justify-center gap-2">
        <button
          onClick={() => add('Emotion')}
          className="text-salmon-400 border-salmon-100 hover:bg-salmon-50 rounded-full border bg-white px-3 py-1 text-xs font-bold"
        >
          + Émotion
        </button>
        <button
          onClick={() => add('Valeur')}
          className="text-skysoft-500 border-skysoft-100 hover:bg-skysoft-50 rounded-full border bg-white px-3 py-1 text-xs font-bold"
        >
          + Valeur
        </button>
        <button
          onClick={() => add('Story')}
          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-500 hover:bg-slate-50"
        >
          + Histoire
        </button>
      </div>

      <div className="relative mx-auto flex h-32 w-40 items-end justify-center overflow-hidden rounded-b-[3rem] rounded-t-xl border-4 border-slate-200 bg-white">
        <div className="absolute top-0 flex h-full w-full flex-wrap content-end justify-center gap-1 p-4">
          {ingredients.map((ing, i) => (
            <div
              key={i}
              className="from-salmon-200 to-skysoft-200 flex h-8 w-8 animate-bounce items-center justify-center rounded-full bg-gradient-to-br text-[8px] font-bold text-slate-600 shadow-sm"
            >
              {ing[0]}
            </div>
          ))}
        </div>
        {/* Steam */}
        {ingredients.length > 0 && (
          <div className="absolute -top-10 left-1/2 flex -translate-x-1/2 gap-2">
            <div className="h-8 w-1 animate-ping rounded-full bg-slate-300/50"></div>
            <div className="h-6 w-1 animate-ping rounded-full bg-slate-300/50 delay-150"></div>
          </div>
        )}
      </div>
      <p className="mt-4 text-xs text-slate-400">Laissez mijoter vos idées.</p>
    </div>
  )
}

export const IdealClientRadar: React.FC = () => {
  return (
    <div className="relative mx-auto my-12 flex h-64 w-64 items-center justify-center rounded-full border border-slate-200 bg-slate-50">
      {/* Background circles */}
      <div className="absolute h-48 w-48 rounded-full border border-slate-200"></div>
      <div className="absolute h-32 w-32 rounded-full border border-slate-200"></div>
      <div className="absolute h-16 w-16 rounded-full border border-slate-200"></div>

      {/* Shape */}
      <div className="bg-salmon-400/30 absolute h-32 w-32 animate-pulse rounded-full blur-xl"></div>
      <svg className="absolute h-full w-full p-8" viewBox="0 0 100 100">
        <polygon
          points="50,10 90,50 50,90 10,50"
          fill="rgba(255, 154, 162, 0.4)"
          stroke="#FF9AA2"
          strokeWidth="2"
        />
      </svg>

      {/* Labels */}
      <span className="absolute top-2 rounded-full bg-white px-2 py-1 text-[10px] font-bold uppercase text-slate-500 shadow-sm">
        Sensible
      </span>
      <span className="absolute bottom-2 rounded-full bg-white px-2 py-1 text-[10px] font-bold uppercase text-slate-500 shadow-sm">
        Ambitieuse
      </span>
      <span className="absolute left-0 rounded-full bg-white px-2 py-1 text-[10px] font-bold uppercase text-slate-500 shadow-sm">
        Créative
      </span>
      <span className="absolute right-0 rounded-full bg-white px-2 py-1 text-[10px] font-bold uppercase text-slate-500 shadow-sm">
        Éthique
      </span>

      <div className="absolute z-10">
        <User className="text-slate-400" size={24} />
      </div>
    </div>
  )
}

export const NurtureSequence: React.FC = () => {
  return (
    <div className="my-10 px-4">
      <h4 className="mb-8 text-center font-serif font-bold text-slate-700">
        Le Chemin de la Confiance
      </h4>
      <div className="relative flex flex-col items-center justify-between gap-4 md:flex-row">
        {/* Connecting Line (Desktop) */}
        <div className="absolute left-0 top-1/2 -z-10 hidden h-1 w-full bg-slate-100 md:block"></div>

        {[
          {
            title: 'Bienvenue',
            icon: <Gift size={16} />,
            color: 'bg-skysoft-100 text-skysoft-600',
          },
          { title: 'Valeur', icon: <Star size={16} />, color: 'bg-cream-200 text-slate-600' },
          {
            title: 'Connexion',
            icon: <MessageCircle size={16} />,
            color: 'bg-salmon-100 text-salmon-500',
          },
          { title: 'Invitation', icon: <Heart size={16} />, color: 'bg-slate-800 text-white' },
        ].map((step, i) => (
          <div
            key={i}
            className="z-10 flex w-full flex-col items-center rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-transform hover:-translate-y-1 md:w-32"
          >
            <div
              className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full ${step.color}`}
            >
              {step.icon}
            </div>
            <span className="text-xs font-bold text-slate-700">{step.title}</span>
            <span className="text-[10px] text-slate-400">J+{i * 2}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export const GratitudeReceipt: React.FC = () => {
  return (
    <div className="relative mx-auto my-12 w-64 rounded-none border-b-4 border-t-4 border-slate-100 bg-white p-6 font-mono text-xs shadow-xl">
      {/* Zigzag borders css trick usually, but simplified here */}
      <div className="mb-6 border-b border-dashed border-slate-200 pb-4 text-center">
        <h4 className="mb-1 text-lg font-bold uppercase text-slate-800">Reçu de Joie</h4>
        <p className="text-slate-400">Commande #DOUCEUR-001</p>
        <p className="text-slate-400">{new Date().toLocaleDateString()}</p>
      </div>

      <div className="mb-6 space-y-2">
        <div className="flex justify-between">
          <span>1x Confiance en soi</span>
          <span className="font-bold">Inestimable</span>
        </div>
        <div className="flex justify-between">
          <span>1x Plan d'action</span>
          <span className="font-bold">Clarté</span>
        </div>
        <div className="flex justify-between">
          <span>∞ Soutien</span>
          <span className="font-bold">Inclus</span>
        </div>
      </div>

      <div className="border-t border-dashed border-slate-200 pt-4 text-center">
        <p className="mb-2 text-slate-500">
          Total payé : <span className="font-bold text-slate-800">Engagement</span>
        </p>
        <p className="italic text-slate-400">Merci de faire grandir le monde.</p>
        <div className="mt-4">
          <Star size={12} className="mx-1 inline text-slate-300" />
          <Star size={12} className="mx-1 inline text-slate-300" />
          <Star size={12} className="mx-1 inline text-slate-300" />
        </div>
      </div>
    </div>
  )
}
