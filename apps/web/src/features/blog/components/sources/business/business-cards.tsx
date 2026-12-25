import React, { useState } from 'react'
import { Calendar, CheckCircle, Download, Heart, Package } from 'lucide-react'

export const ZenBundleCard: React.FC = () => {
  return (
    <div className="shadow-salmon-50/50 group relative my-10 overflow-hidden rounded-3xl border border-slate-100 bg-white p-6 shadow-lg">
      <div className="bg-salmon-100 text-salmon-600 absolute right-0 top-0 rounded-bl-2xl px-4 py-2 text-xs font-bold">
        Coffret Intégral
      </div>
      <div className="flex flex-col items-center gap-6 md:flex-row">
        <div className="bg-cream-100 relative flex aspect-square w-full items-center justify-center rounded-2xl p-4 md:w-1/3">
          <div className="from-salmon-50 to-skysoft-50 absolute inset-0 rounded-2xl bg-gradient-to-br opacity-50" />
          <Package size={64} className="relative z-10 text-slate-300" />
          <div className="absolute right-4 top-4 rotate-6 rounded-lg bg-white p-2 text-xs font-bold text-slate-500 shadow-sm">
            Ebook
          </div>
          <div className="absolute bottom-4 left-4 -rotate-3 rounded-lg bg-white p-2 text-xs font-bold text-slate-500 shadow-sm">
            Notion
          </div>
        </div>
        <div className="flex-1">
          <h3 className="mb-2 font-serif text-2xl font-bold text-slate-800">
            Le Pack "Slow Business"
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-slate-500">
            Tout ce dont vous avez besoin pour organiser votre activité sans vous épuiser. Une
            approche holistique de l'entrepreneuriat.
          </p>
          <div className="mb-6 flex flex-wrap gap-2">
            <span className="bg-skysoft-50 text-skysoft-600 flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold">
              <CheckCircle size={12} /> Template Notion
            </span>
            <span className="bg-skysoft-50 text-skysoft-600 flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold">
              <CheckCircle size={12} /> Workbook PDF
            </span>
            <span className="bg-skysoft-50 text-skysoft-600 flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold">
              <CheckCircle size={12} /> Audio Focus
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-slate-400 line-through">Valeur : 97&nbsp;€</span>
              <span className="text-salmon-500 text-xl font-bold">
                49&nbsp;€ <span className="text-xs font-normal text-slate-400">/ offre douceur</span>
              </span>
            </div>
            <button className="hover:bg-salmon-400 rounded-xl bg-slate-800 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-200 transition-colors">
              S'offrir ce cadeau
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export const SerenityBooking: React.FC = () => {
  const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven']
  const [selected, setSelected] = useState<number | null>(null)

  return (
    <div className="border-cream-200 bg-cream-50 my-10 rounded-3xl border p-8">
      <div className="mb-6 text-center">
        <h4 className="flex items-center justify-center gap-2 font-serif text-xl font-bold text-slate-700">
          <Calendar className="text-salmon-300" size={20} />
          Réserver un moment
        </h4>
        <p className="mt-1 text-xs text-slate-400">
          Choisissez un créneau où vous vous sentez disponible.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-5 gap-2">
        {days.map((day, i) => (
          <div key={i} className="text-center">
            <span className="mb-2 block text-[10px] font-bold uppercase text-slate-400">{day}</span>
            <div className="space-y-2">
              <button
                onClick={() => setSelected(i * 10 + 1)}
                className={`w-full rounded-lg border py-2 text-xs font-bold transition-all ${selected === i * 10 + 1 ? 'border-salmon-400 bg-salmon-400 text-white shadow-md' : 'hover:border-salmon-200 border-slate-100 bg-white text-slate-500'}`}
              >
                10:00
              </button>
              {i % 2 === 0 && (
                <button
                  onClick={() => setSelected(i * 10 + 2)}
                  className={`w-full rounded-lg border py-2 text-xs font-bold transition-all ${selected === i * 10 + 2 ? 'border-salmon-400 bg-salmon-400 text-white shadow-md' : 'hover:border-salmon-200 border-slate-100 bg-white text-slate-500'}`}
                >
                  14:30
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="text-center">
        <button
          className={`rounded-xl px-8 py-3 font-bold transition-all ${selected ? 'bg-slate-800 text-white shadow-lg' : 'cursor-not-allowed bg-slate-200 text-slate-400'}`}
        >
          Confirmer la séance
        </button>
      </div>
    </div>
  )
}

export const KindnessWall: React.FC = () => {
  return (
    <div className="my-12">
      <h4 className="mb-8 text-center font-serif text-xl font-bold text-slate-700">Mots Doux</h4>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="bg-salmon-50 rotate-1 rounded-2xl rounded-tr-[3rem] p-6 shadow-sm transition-transform hover:z-10 hover:rotate-0">
          <p className="mb-4 font-serif italic text-slate-600">
            "J'ai enfin arrêté de culpabiliser de ne pas travailler 10h par jour. Ce programme a
            changé ma vie."
          </p>
          <div className="flex items-center gap-2">
            <div className="text-salmon-400 flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold">
              C
            </div>
            <span className="text-salmon-400 text-xs font-bold uppercase">
              Chloé, Illustratrice
            </span>
          </div>
        </div>
        <div className="bg-skysoft-50 -rotate-1 rounded-2xl rounded-bl-[3rem] p-6 shadow-sm transition-transform hover:z-10 hover:rotate-0">
          <p className="mb-4 font-serif italic text-slate-600">
            "Les templates Notion sont d'une beauté ! Ça me donne envie de m'organiser chaque
            matin."
          </p>
          <div className="flex items-center gap-2">
            <div className="text-skysoft-500 flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold">
              M
            </div>
            <span className="text-skysoft-500 text-xs font-bold uppercase">Marc, Architecte</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export const FreebieMagnet: React.FC = () => {
  return (
    <div className="border-salmon-200 group relative my-10 overflow-hidden rounded-3xl border-2 border-dashed bg-white p-8 text-center">
      <div className="bg-salmon-100 absolute -left-10 -top-10 h-32 w-32 rounded-full opacity-50 blur-2xl transition-transform duration-700 group-hover:scale-150" />

      <div className="relative z-10">
        <div className="text-salmon-400 mx-auto mb-4 flex h-16 w-16 rotate-12 items-center justify-center rounded-2xl bg-white shadow-lg transition-transform duration-300 group-hover:rotate-0">
          <Download size={32} />
        </div>
        <h3 className="mb-2 font-serif text-2xl font-bold text-slate-800">
          Le "Soft Planner" Hebdomadaire
        </h3>
        <p className="mx-auto mb-6 max-w-sm text-sm text-slate-500">
          Un outil gratuit pour planifier votre semaine en fonction de votre énergie, pas seulement
          de vos deadlines.
        </p>
        <div className="mx-auto flex max-w-sm rounded-xl bg-slate-50 p-1">
          <input
            type="email"
            placeholder="Votre email doux"
            className="flex-1 border-none bg-transparent px-4 text-sm text-slate-600 placeholder-slate-400 outline-none focus:ring-0"
          />
          <button className="bg-salmon-400 hover:bg-salmon-500 rounded-lg px-4 py-2 text-xs font-bold text-white transition-colors">
            Recevoir
          </button>
        </div>
        <p className="mt-3 flex items-center justify-center gap-1 text-[10px] text-slate-400">
          <Heart size={10} className="fill-salmon-200 text-salmon-200" /> Déjà téléchargé 2500+ fois
        </p>
      </div>
    </div>
  )
}
