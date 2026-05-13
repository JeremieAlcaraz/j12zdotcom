import React, { useEffect, useState } from 'react'
import {
  Battery,
  BatteryLow,
  BatteryMedium,
  Filter,
  Focus,
  Pause,
  Play,
  Star,
  Sunset,
  VolumeX,
  Wind,
} from 'lucide-react'

export const AttentionBattery: React.FC = () => {
  const [tabs, setTabs] = useState(3)

  const getBatteryLevel = () => Math.max(0, 100 - tabs * 15)
  const level = getBatteryLevel()

  return (
    <div className="my-12 flex flex-col items-center rounded-3xl border border-slate-100 bg-slate-50 p-8">
      <h4 className="mb-6 flex items-center gap-2 font-bold text-slate-700">
        {level > 50 ? (
          <Battery className="text-skysoft-500" />
        ) : level > 20 ? (
          <BatteryMedium className="text-amber-500" />
        ) : (
          <BatteryLow className="text-salmon-500" />
        )}
        Batterie d'Attention
      </h4>

      <div className="mb-6 w-full max-w-md rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Onglets ouverts : {tabs}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setTabs(Math.max(1, tabs - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              -
            </button>
            <button
              onClick={() => setTabs(tabs + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              +
            </button>
          </div>
        </div>

        <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full transition-all duration-500 ${level > 50 ? 'bg-skysoft-400' : level > 20 ? 'bg-amber-400' : 'bg-salmon-400'}`}
            style={{ width: `${level}%` }}
          />
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">
          Chaque contexte ouvert draine votre énergie cognitive en arrière-plan.
        </p>
      </div>
    </div>
  )
}

export const FocusBubble: React.FC = () => {
  const [focusTime, setFocusTime] = useState(0)
  const [isFocusing, setIsFocusing] = useState(false)
  const [popped, setPopped] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isFocusing && !popped) {
      interval = setInterval(() => {
        setFocusTime(prev => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isFocusing, popped])

  const handleDistraction = () => {
    if (isFocusing) {
      setPopped(true)
      setIsFocusing(false)
      setTimeout(() => {
        setPopped(false)
        setFocusTime(0)
      }, 2000)
    }
  }

  const size = Math.min(300, 100 + focusTime * 5)

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-6 flex items-center gap-2 font-bold text-slate-700">
        <Focus size={18} className="text-skysoft-500" /> Bulle de Concentration
      </h4>

      <div
        className="relative flex h-80 w-full max-w-md cursor-crosshair items-center justify-center overflow-hidden rounded-3xl border border-slate-100 bg-slate-50"
        onMouseLeave={handleDistraction}
      >
        {!isFocusing && !popped && (
          <button
            onClick={() => setIsFocusing(true)}
            className="text-skysoft-600 z-10 rounded-full bg-white/80 px-6 py-3 text-sm font-bold shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
          >
            Entrer dans la bulle
          </button>
        )}

        {popped && (
          <div className="text-salmon-500 animate-bounce font-bold">
            Pop ! Distraction détectée.
          </div>
        )}

        <div
          className={`from-skysoft-200/40 to-skysoft-100/10 border-skysoft-300/30 absolute rounded-full border bg-gradient-to-tr backdrop-blur-md transition-all duration-1000 ease-out ${popped ? 'opacity-0' : 'opacity-100'}`}
          style={{
            width: size,
            height: size,
            transform: popped ? 'scale(1.5)' : isFocusing ? 'scale(1)' : 'scale(0)',
          }}
        />

        {isFocusing && (
          <div className="absolute bottom-4 text-xs text-slate-400">
            Ne sortez pas la souris du cadre... ({focusTime}s)
          </div>
        )}
      </div>
    </div>
  )
}

export const DigitalSunset: React.FC = () => {
  const [time, setTime] = useState(12) // 0 to 24

  const getColors = () => {
    if (time < 6) return 'bg-slate-900 text-slate-300 border-slate-800' // Night
    if (time < 10) return 'bg-skysoft-50 text-slate-600 border-skysoft-100' // Morning
    if (time < 18) return 'bg-white text-slate-800 border-slate-100' // Day
    if (time < 21) return 'bg-orange-50 text-orange-900 border-orange-100' // Sunset
    return 'bg-slate-800 text-slate-300 border-slate-700' // Evening
  }

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-6 flex items-center gap-2 font-bold text-slate-700">
        <Sunset size={18} className="text-orange-400" /> Crépuscule Numérique
      </h4>

      <div
        className={`w-full max-w-md rounded-3xl border p-8 transition-colors duration-1000 ${getColors()}`}
      >
        <div className="mb-8 text-center">
          <div className="mb-2 font-serif text-3xl font-bold">
            {Math.floor(time).toString().padStart(2, '0')}:00
          </div>
          <p className="text-sm opacity-70">
            {time >= 18
              ? "L'écran s'adoucit pour préparer le sommeil."
              : 'Lumière optimale pour la concentration.'}
          </p>
        </div>

        <input
          type="range"
          min="0"
          max="24"
          step="1"
          value={time}
          onChange={e => setTime(Number(e.target.value))}
          className="w-full accent-orange-400"
        />
      </div>
    </div>
  )
}

export const MindfulBreathing: React.FC = () => {
  const [phase, setPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale')
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    let timeout: NodeJS.Timeout
    if (isActive) {
      if (phase === 'Inhale') {
        timeout = setTimeout(() => setPhase('Hold'), 4000)
      } else if (phase === 'Hold') {
        timeout = setTimeout(() => setPhase('Exhale'), 4000)
      } else if (phase === 'Exhale') {
        timeout = setTimeout(() => setPhase('Inhale'), 4000)
      }
    }
    return () => clearTimeout(timeout)
  }, [phase, isActive])

  const getScale = () => {
    if (!isActive) return 'scale-100'
    if (phase === 'Inhale') return 'scale-150'
    if (phase === 'Hold') return 'scale-150'
    return 'scale-100'
  }

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-6 flex items-center gap-2 font-bold text-slate-700">
        <Wind size={18} className="text-skysoft-400" /> Respiration Consciente
      </h4>

      <div className="relative flex h-64 w-full max-w-md flex-col items-center justify-center overflow-hidden rounded-3xl border border-slate-100 bg-slate-50">
        <div
          className={`bg-skysoft-200/50 absolute flex h-32 w-32 items-center justify-center rounded-full mix-blend-multiply transition-transform duration-[4000ms] ease-in-out ${getScale()}`}
        >
          <div className="bg-skysoft-300/50 flex h-24 w-24 items-center justify-center rounded-full">
            <span
              className={`text-skysoft-700 text-sm font-bold transition-opacity duration-500 ${isActive ? 'opacity-100' : 'opacity-0'}`}
            >
              {phase === 'Inhale' ? 'Inspirez' : phase === 'Hold' ? 'Maintenez' : 'Expirez'}
            </span>
          </div>
        </div>

        {!isActive && (
          <button
            onClick={() => {
              setIsActive(true)
              setPhase('Inhale')
            }}
            className="absolute bottom-6 rounded-full bg-white px-6 py-2 text-sm font-bold text-slate-600 shadow-sm transition-all hover:shadow-md"
          >
            Commencer
          </button>
        )}
        {isActive && (
          <button
            onClick={() => {
              setIsActive(false)
              setPhase('Inhale')
            }}
            className="absolute bottom-6 text-xs text-slate-400 hover:text-slate-600"
          >
            Arrêter
          </button>
        )}
      </div>
    </div>
  )
}

export const NotificationSieve: React.FC = () => {
  const [shaking, setShaking] = useState(false)
  const [items, setItems] = useState([
    { id: 1, type: 'noise', text: 'Promo -10%', color: 'bg-red-100' },
    { id: 2, type: 'gold', text: 'Message Maman', color: 'bg-green-100' },
    { id: 3, type: 'noise', text: 'Breaking News', color: 'bg-slate-100' },
    { id: 4, type: 'gold', text: 'Contrat Signé', color: 'bg-green-100' },
    { id: 5, type: 'noise', text: 'Like Instagram', color: 'bg-red-100' },
  ])

  const shake = () => {
    setShaking(true)
    setTimeout(() => {
      setItems(prev => prev.filter(i => i.type === 'gold')) // Remove noise
      setShaking(false)
    }, 1000)
  }

  const reset = () => {
    setItems([
      { id: 1, type: 'noise', text: 'Promo -10%', color: 'bg-red-100' },
      { id: 2, type: 'gold', text: 'Message Maman', color: 'bg-green-100' },
      { id: 3, type: 'noise', text: 'Breaking News', color: 'bg-slate-100' },
      { id: 4, type: 'gold', text: 'Contrat Signé', color: 'bg-green-100' },
      { id: 5, type: 'noise', text: 'Like Instagram', color: 'bg-red-100' },
    ])
  }

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-6 flex items-center gap-2 font-bold text-slate-700">
        <Filter size={18} className="text-slate-400" /> Le Tamis Numérique
      </h4>

      {/* The Sieve */}
      <div
        className={`relative w-64 rounded-3xl border-b-8 border-slate-900 bg-slate-800 p-4 transition-transform ${shaking ? 'animate-[shake_0.5s_ease-in-out_infinite]' : ''}`}
      >
        {/* Mesh */}
        <div className="absolute bottom-4 left-4 right-4 z-0 h-1 bg-white/20"></div>

        {/* Items */}
        <div className="relative z-10 flex min-h-[100px] flex-wrap content-end justify-center gap-2">
          {items.map(item => (
            <div
              key={item.id}
              className={`rounded-full px-3 py-1 text-[10px] font-bold shadow-sm transition-all duration-500 ${item.color} ${item.type === 'noise' && shaking ? 'translate-y-20 opacity-0' : ''}`}
            >
              {item.text}
            </div>
          ))}
          {items.length === 0 && <span className="text-xs text-white">Tout est vide...</span>}
        </div>
      </div>

      {/* Trash Bin below */}
      <div className="mt-8 text-center">
        <button
          onClick={shake}
          disabled={items.length === 2 || shaking}
          className="bg-salmon-400 hover:bg-salmon-500 rounded-full px-6 py-2 text-xs font-bold text-white transition-colors disabled:opacity-50"
        >
          {shaking ? 'Filtrage...' : 'Secouer le tamis'}
        </button>
        {items.length === 2 && (
          <button onClick={reset} className="mx-auto mt-4 block text-xs text-slate-400 underline">
            Recharger
          </button>
        )}
      </div>
    </div>
  )
}

export const GratitudeSky: React.FC = () => {
  const [stars, setStars] = useState<{ id: number; x: number; y: number; text: string }[]>([])
  const [input, setInput] = useState('')

  const addStar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input) return
    const newStar = {
      id: Date.now(),
      x: Math.random() * 90 + 5, // 5% to 95%
      y: Math.random() * 80 + 10,
      text: input,
    }
    setStars([...stars, newStar])
    setInput('')
  }

  return (
    <div className="my-12">
      <div className="relative min-h-[300px] overflow-hidden rounded-3xl bg-[#0B1026] p-6 shadow-2xl">
        {/* Background Stars (Static) */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage: 'radial-gradient(white 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        ></div>

        {/* Title */}
        <div className="relative z-10 mb-6 text-center">
          <h4 className="font-serif font-bold text-white/80">Ciel de Gratitude</h4>
        </div>

        {/* Interactive Stars */}
        {stars.map(star => (
          <div
            key={star.id}
            className="group absolute cursor-pointer"
            style={{ left: `${star.x}%`, top: `${star.y}%` }}
          >
            <div className="h-1 w-1 animate-pulse rounded-full bg-white shadow-[0_0_10px_white]"></div>
            {/* Tooltip */}
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-white/20 bg-white/10 px-3 py-1 text-[10px] text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
              {star.text}
            </div>
          </div>
        ))}

        {/* Input Area */}
        <div className="absolute bottom-6 left-6 right-6">
          <form
            onSubmit={addStar}
            className="flex gap-2 rounded-xl border border-white/20 bg-white/10 p-1 backdrop-blur-md"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Une petite joie du jour..."
              className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder-white/30 outline-none"
            />
            <button
              type="submit"
              className="hover:bg-skysoft-100 rounded-lg bg-white p-2 text-[#0B1026] transition-colors"
            >
              <Star size={16} fill="currentColor" />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export const SilencePlayer: React.FC = () => {
  const [playing, setPlaying] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60) // 60 seconds of silence

  useEffect(() => {
    let interval: any
    if (playing && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000)
    } else if (timeLeft === 0) {
      setPlaying(false)
    }
    return () => clearInterval(interval)
  }, [playing, timeLeft])

  return (
    <div className="bg-cream-50 border-cream-200 relative my-10 overflow-hidden rounded-3xl border p-8 text-center">
      <h4 className="mb-6 flex items-center justify-center gap-2 font-serif font-bold text-slate-700">
        <VolumeX size={18} className="text-slate-400" /> Lecteur de Silence
      </h4>

      {/* Visualizer */}
      <div className="mb-8 flex h-24 items-center justify-center gap-1">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className={`w-1.5 rounded-full bg-slate-300 transition-all duration-1000 ${playing ? 'animate-[wave_2s_ease-in-out_infinite]' : 'h-1'}`}
            style={{
              height: playing ? undefined : '4px',
              animationDelay: `${i * 0.1}s`,
            }}
          ></div>
        ))}
      </div>

      <div className="mb-8 font-mono text-4xl font-light text-slate-400">
        00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
      </div>

      <button
        onClick={() => setPlaying(!playing)}
        className={`flex h-16 w-16 items-center justify-center rounded-full shadow-lg transition-all ${playing ? 'bg-white text-slate-800' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
      >
        {playing ? (
          <Pause size={24} fill="currentColor" />
        ) : (
          <Play size={24} fill="currentColor" className="ml-1" />
        )}
      </button>

      <p className="mt-6 text-xs uppercase tracking-widest text-slate-400">
        {playing ? 'Écoutez le calme...' : '60 secondes de déconnexion'}
      </p>
    </div>
  )
}

export const SocialBattery: React.FC = () => {
  const [level, setLevel] = useState(50)

  const getStatus = () => {
    if (level < 20) return { msg: "Mode Ermite activé. Pas d'appels.", color: 'bg-red-400' }
    if (level < 50) return { msg: "Peu d'énergie. SMS seulement.", color: 'bg-yellow-400' }
    if (level < 80) return { msg: 'Disponible pour les proches.', color: 'bg-skysoft-400' }
    return { msg: 'Prêt à conquérir le monde !', color: 'bg-green-400' }
  }

  const status = getStatus()

  return (
    <div className="my-12 flex flex-col items-center">
      <h4 className="mb-8 flex items-center gap-2 font-bold text-slate-700">
        <Battery size={18} /> Batterie Sociale
      </h4>

      <div className="flex items-center gap-8">
        {/* The Battery Visual */}
        <div className="relative h-40 w-24 rounded-2xl border-4 border-slate-300 p-1">
          {/* Cap */}
          <div className="absolute -top-3 left-1/2 h-2 w-8 -translate-x-1/2 rounded-t-md bg-slate-300"></div>

          <div className="relative h-full w-full overflow-hidden rounded-xl bg-slate-50">
            <div
              className={`absolute bottom-0 w-full transition-all duration-500 ease-in-out ${status.color} opacity-80`}
              style={{ height: `${level}%` }}
            >
              {/* Liquid bubbles effect */}
              <div className="absolute top-0 h-2 w-full animate-pulse bg-white/30"></div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex h-40 flex-col justify-between gap-4 py-2">
          <button
            onClick={() => setLevel(Math.min(100, level + 10))}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600 hover:bg-green-100"
          >
            +
          </button>
          <div className="relative mx-auto h-full w-1 rounded-full bg-slate-100">
            <div
              className="absolute bottom-0 w-full rounded-full bg-slate-300 transition-all duration-300"
              style={{ height: `${level}%` }}
            ></div>
          </div>
          <button
            onClick={() => setLevel(Math.max(0, level - 10))}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600 hover:bg-red-100"
          >
            -
          </button>
        </div>
      </div>

      <div className="animate-fade-in mt-8 max-w-xs rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm">
        <p className="text-sm font-bold text-slate-700">{status.msg}</p>
        <p className="mt-1 text-[10px] text-slate-400">Niveau : {level}%</p>
      </div>
    </div>
  )
}
