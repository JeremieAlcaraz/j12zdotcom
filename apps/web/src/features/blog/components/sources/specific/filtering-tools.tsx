import React, { useState } from 'react'
import { Heart, Instagram, Leaf, Scale, Sprout, Star, Trash } from 'lucide-react'

export const DigitalComposter: React.FC = () => {
  const [input, setInput] = useState('')
  const [composting, setComposting] = useState(false)
  const [fertility, setFertility] = useState(0)

  const compost = () => {
    if (!input) return
    setComposting(true)
    setTimeout(() => {
      setComposting(false)
      setFertility(f => Math.min(f + 1, 5)) // Max 5 levels of plants
      setInput('')
    }, 2000)
  }

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-6 flex items-center gap-2 font-bold text-slate-700">
        <Leaf size={18} className="text-green-600" /> Composteur d'Idées
      </h4>

      <div className="relative flex h-64 w-64 flex-col justify-end overflow-hidden rounded-3xl border-4 border-amber-900/20 bg-amber-900/10">
        {/* Soil Level */}
        <div
          className="relative flex w-full items-end justify-center bg-gradient-to-t from-amber-800 to-amber-700 transition-all duration-1000 ease-out"
          style={{ height: `${20 + fertility * 15}%` }}
        >
          {/* Plants growing based on fertility */}
          {fertility > 0 && (
            <Sprout
              size={24}
              className="animate-scale-in absolute bottom-full left-4 text-green-400"
            />
          )}
          {fertility > 2 && (
            <Sprout
              size={32}
              className="animate-scale-in absolute bottom-full right-8 text-green-300 delay-100"
            />
          )}
          {fertility > 4 && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 animate-bounce text-2xl">
              🌻
            </div>
          )}

          <span className="mb-2 text-[10px] font-bold uppercase tracking-widest text-amber-200/50">
            Terreau Fertile
          </span>
        </div>

        {/* Falling Text Animation */}
        {composting && (
          <div className="absolute left-1/2 top-10 -translate-x-1/2 animate-[fall_1.5s_ease-in_forwards] rounded bg-white p-2 text-xs text-slate-500 opacity-0 shadow-sm">
            {input}
          </div>
        )}
      </div>

      <div className="mt-6 flex w-full max-w-sm gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Une idée abandonnée..."
          className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-amber-400 focus:outline-none"
        />
        <button
          onClick={compost}
          disabled={!input || composting}
          className="rounded-lg bg-amber-700 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-amber-800 disabled:opacity-50"
        >
          Composter
        </button>
      </div>
      <p className="mt-4 text-center text-xs text-slate-400">
        Rien ne se perd. Vos idées abandonnées nourrissent votre créativité future.
      </p>
    </div>
  )
}

export const UnfollowScale: React.FC = () => {
  const [value, setValue] = useState(50) // 0 (Noise) to 100 (Value)

  // Rotation: -20deg (Unfollow) to 20deg (Keep)
  const rotation = (value - 50) * 0.4

  return (
    <div className="bg-cream-50 border-cream-200 my-10 rounded-3xl border p-8">
      <h4 className="mb-10 flex items-center justify-center gap-2 text-center font-serif font-bold text-slate-700">
        <Scale size={18} /> Balance du Désabonnement
      </h4>

      <div className="relative mb-8 flex h-40 items-end justify-center">
        {/* The Scale */}
        <div
          className="relative h-2 w-48 rounded-full bg-slate-800 transition-transform duration-300 ease-out"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          {/* Left Pan (Noise) */}
          <div
            className="absolute bottom-[-40px] left-0 flex origin-top transform flex-col items-center"
            style={{ transform: `rotate(${-rotation}deg)` }}
          >
            <div className="h-12 w-0.5 bg-slate-400"></div>
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-xl border-2 bg-white shadow-md ${value < 40 ? 'scale-110 border-red-400 text-red-500' : 'border-slate-200 text-slate-400'}`}
            >
              <Trash size={24} />
            </div>
          </div>

          {/* Right Pan (Value) */}
          <div
            className="absolute bottom-[-40px] right-0 flex origin-top transform flex-col items-center"
            style={{ transform: `rotate(${-rotation}deg)` }}
          >
            <div className="h-12 w-0.5 bg-slate-400"></div>
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-xl border-2 bg-white shadow-md ${value > 60 ? 'border-skysoft-400 text-skysoft-500 scale-110' : 'border-slate-200 text-slate-400'}`}
            >
              <Star size={24} />
            </div>
          </div>
        </div>
        {/* Base */}
        <div className="absolute bottom-[-20px] h-16 w-4 rounded-t-lg bg-slate-300"></div>
      </div>

      <div className="mb-2 flex items-center justify-between px-4 text-xs font-bold uppercase tracking-widest text-slate-500">
        <span>Frustration</span>
        <span>Inspiration</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={e => setValue(Number(e.target.value))}
        className="to-skysoft-200 h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-red-200 via-slate-200"
      />

      <div className="mt-6 h-6 text-center">
        {value < 40 ? (
          <span className="animate-pulse font-bold text-red-500">Unfollow immédiat !</span>
        ) : value > 60 ? (
          <span className="text-skysoft-500 font-bold">À garder précieusement.</span>
        ) : (
          <span className="italic text-slate-400">Hésitation...</span>
        )}
      </div>
    </div>
  )
}

export const ParetoProgressBar: React.FC = () => {
  const [progress, setProgress] = useState(0)

  const handleClick = () => {
    setProgress(p => Math.min(p + 5, 100))
  }

  const getZone = () => {
    if (progress < 80) return { label: 'En cours', color: 'bg-skysoft-400' }
    if (progress < 95) return { label: 'Good Enough (Stop !)', color: 'bg-green-400' }
    return { label: 'Perfectionnisme Toxique', color: 'bg-red-400' }
  }

  const zone = getZone()

  return (
    <div className="my-12 rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
      <h4 className="mb-2 font-serif font-bold text-slate-700">La Jauge Pareto</h4>
      <p className="mb-8 text-xs text-slate-400">L'objectif n'est pas 100%. C'est 80%.</p>

      <div
        className="relative mb-6 h-12 w-full cursor-pointer overflow-hidden rounded-full bg-slate-100"
        onClick={handleClick}
      >
        {/* Zones markers */}
        <div className="absolute bottom-0 left-[80%] top-0 z-10 w-0.5 border-l border-dashed border-slate-400 bg-white opacity-50"></div>
        <div className="absolute bottom-0 left-[95%] top-0 z-10 w-0.5 border-l border-dashed border-slate-400 bg-white opacity-50"></div>

        <div
          className={`h-full transition-all duration-300 ease-out ${zone.color}`}
          style={{ width: `${progress}%` }}
        ></div>

        {/* Labels on bar */}
        <span className="absolute left-[82%] top-1/2 -translate-y-1/2 rotate-90 text-[8px] font-bold uppercase text-slate-500 md:rotate-0">
          Or
        </span>
        <span className="absolute left-[96%] top-1/2 -translate-y-1/2 rotate-90 text-[8px] font-bold uppercase text-red-500 md:rotate-0">
          Danger
        </span>
      </div>

      <p
        className={`mb-6 text-sm font-bold ${progress >= 95 ? 'animate-pulse text-red-500' : progress >= 80 ? 'text-green-600' : 'text-slate-500'}`}
      >
        {zone.label} ({progress}%)
      </p>

      <div className="flex justify-center gap-4">
        <button
          onClick={handleClick}
          className="rounded-lg bg-slate-800 px-6 py-2 text-xs font-bold text-white transition-colors hover:bg-slate-700"
        >
          Travailler (+5%)
        </button>
        <button
          onClick={() => setProgress(0)}
          className="rounded-lg border border-slate-200 bg-white px-6 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-50"
        >
          Reset
        </button>
      </div>
    </div>
  )
}

export const RealityCheckGrid: React.FC = () => {
  const [flipped, setFlipped] = useState<number | null>(null)

  const cards = [
    {
      id: 1,
      front: 'Couple Parfait #Goals',
      back: 'Dispute dans la voiture 5min avant',
      img: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=300&q=80',
    },
    {
      id: 2,
      front: 'Entrepreneur à Succès',
      back: 'Doute de soi & Impayés',
      img: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=300&q=80',
    },
    {
      id: 3,
      front: 'Morning Routine Zen',
      back: 'Réveil raté & Café renversé',
      img: 'https://images.unsplash.com/photo-1544367563-12123d8965cd?auto=format&fit=crop&w=300&q=80',
    },
  ]

  return (
    <div className="my-12">
      <h4 className="mb-8 flex items-center justify-center gap-2 text-center font-bold text-slate-700">
        <Instagram size={18} className="text-salmon-400" /> Flipboard de Réalité
      </h4>

      <div className="flex flex-col justify-center gap-4 md:flex-row">
        {cards.map(card => (
          <div
            key={card.id}
            onClick={() => setFlipped(flipped === card.id ? null : card.id)}
            className="perspective-1000 group h-64 w-full cursor-pointer md:w-48"
          >
            <div
              className={`transform-style-3d relative h-full w-full transition-transform duration-500 ${flipped === card.id ? 'rotate-y-180' : ''}`}
            >
              {/* Front */}
              <div className="backface-hidden absolute inset-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-md transition-shadow group-hover:shadow-lg">
                <img src={card.img} className="h-4/5 w-full object-cover" />
                <div className="flex h-1/5 items-center justify-center bg-white">
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-700">
                    <Heart size={10} className="fill-red-400 text-red-400" /> {card.front}
                  </span>
                </div>
                <div className="absolute right-2 top-2 rounded bg-white/80 px-2 py-1 text-[10px] font-bold text-slate-500 backdrop-blur">
                  Instagram
                </div>
              </div>

              {/* Back */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-slate-700 bg-slate-800 p-6 text-center shadow-inner">
                <span className="mb-4 text-2xl">🌪️</span>
                <p className="mb-2 text-sm font-bold text-white">La Réalité</p>
                <p className="text-xs italic text-slate-400">"{card.back}"</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-slate-400">
        Ne comparez pas vos coulisses à la scène des autres.
      </p>
    </div>
  )
}
