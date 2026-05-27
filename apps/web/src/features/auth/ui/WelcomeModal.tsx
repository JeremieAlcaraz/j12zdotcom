import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Heart,
  Sparkles,
  Sunset,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'

type WelcomeTheme = 'marshmallow' | 'lavender' | 'peach' | 'mint' | 'honey'
type WelcomeElementsType = 'hearts' | 'clouds' | 'stars' | 'bubbles'

export interface WelcomeSettings {
  nickname: string
  avatar: string
  theme: WelcomeTheme
  intention: string
  elementsType: WelcomeElementsType
  audioEnabled: boolean
}

interface WelcomeModalProps {
  isOpen: boolean
  onComplete: (settings: WelcomeSettings) => void
}

interface ThemeConfig {
  id: WelcomeTheme
  name: string
  modalBg: string
  textColor: string
  subtextColor: string
  accentBg: string
  accentHover: string
  accentText: string
  primaryBg: string
  shadowColor: string
}

const THEMES: Record<WelcomeTheme, ThemeConfig> = {
  marshmallow: {
    id: 'marshmallow',
    name: 'Marshmallow Rose 🌸',
    modalBg: 'bg-white/80 border-pink-200/50',
    textColor: 'text-rose-800',
    subtextColor: 'text-rose-600/80',
    accentBg: 'bg-rose-400',
    accentHover: 'hover:bg-rose-500',
    accentText: 'text-white',
    primaryBg: 'bg-pink-100/50',
    shadowColor: 'shadow-rose-200/50',
  },
  lavender: {
    id: 'lavender',
    name: 'Brume Lilas 💜',
    modalBg: 'bg-white/80 border-purple-200/50',
    textColor: 'text-purple-800',
    subtextColor: 'text-purple-600/80',
    accentBg: 'bg-purple-400',
    accentHover: 'hover:bg-purple-500',
    accentText: 'text-white',
    primaryBg: 'bg-purple-100/50',
    shadowColor: 'shadow-purple-200/50',
  },
  peach: {
    id: 'peach',
    name: 'Pêche Veloutée 🍑',
    modalBg: 'bg-white/80 border-orange-200/50',
    textColor: 'text-amber-900',
    subtextColor: 'text-orange-800/80',
    accentBg: 'bg-orange-300',
    accentHover: 'hover:bg-orange-400',
    accentText: 'text-white',
    primaryBg: 'bg-orange-100/50',
    shadowColor: 'shadow-orange-200/50',
  },
  mint: {
    id: 'mint',
    name: 'Nuage Mentholé 🍃',
    modalBg: 'bg-white/80 border-emerald-200/50',
    textColor: 'text-emerald-900',
    subtextColor: 'text-teal-800/80',
    accentBg: 'bg-emerald-400',
    accentHover: 'hover:bg-emerald-500',
    accentText: 'text-white',
    primaryBg: 'bg-emerald-100/50',
    shadowColor: 'shadow-emerald-200/50',
  },
  honey: {
    id: 'honey',
    name: 'Miel Doré 🍯',
    modalBg: 'bg-white/80 border-amber-200/50',
    textColor: 'text-amber-900',
    subtextColor: 'text-amber-800/80',
    accentBg: 'bg-amber-400',
    accentHover: 'hover:bg-amber-500',
    accentText: 'text-warm-gray-900',
    primaryBg: 'bg-amber-100/50',
    shadowColor: 'shadow-amber-200/50',
  },
}

const AVATARS = [
  { char: '🥰', label: 'Câlin' },
  { char: '🐱', label: 'Minou' },
  { char: '🌸', label: 'Fleur' },
  { char: '🧸', label: 'Ourson' },
  { char: '🐑', label: 'Mouton' },
  { char: '🐰', label: 'Lapinous' },
  { char: '☁️', label: 'Nuage' },
  { char: '🧁', label: 'Cupcake' },
  { char: '🍰', label: 'Gâteau' },
  { char: '🦢', label: 'Cygne' },
]

const INTENTIONS = [
  "Prendre le temps d'écouter les battements de mon coeur ✨",
  "M'autoriser une pause méritée dans la douceur d'un cocon ☁️",
  "Savourer l'instant présent sans culpabiliser 🌸",
  'Semer des pensées positives et cultiver la bienveillance 🧸',
  "Ralentir mon rythme de vie, un souffle doux après l'autre 🌿",
  'Accueillir mes émotions avec tendresse et compassion 🥐',
]

const SVG_HEART =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
const SVG_CLOUD =
  'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z'
const SVG_STAR =
  'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'

let audioCtx: AudioContext | null = null

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext
  audioCtx ??= new AudioContextConstructor()
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume()
  }
  return audioCtx
}

function playChime(freq1 = 523.25, freq2 = 659.25, duration = 0.8) {
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime
    const osc1 = ctx.createOscillator()
    const gain1 = ctx.createGain()

    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq1, now)
    osc1.frequency.exponentialRampToValueAtTime(freq1 * 1.01, now + duration)
    gain1.gain.setValueAtTime(0, now)
    gain1.gain.linearRampToValueAtTime(0.08, now + 0.05)
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc1.connect(gain1)
    gain1.connect(ctx.destination)
    osc1.start(now)
    osc1.stop(now + duration)

    window.setTimeout(() => {
      try {
        const subCtx = getAudioContext()
        const subNow = subCtx.currentTime
        const osc2 = subCtx.createOscillator()
        const gain2 = subCtx.createGain()
        osc2.type = 'sine'
        osc2.frequency.setValueAtTime(freq2, subNow)
        gain2.gain.setValueAtTime(0, subNow)
        gain2.gain.linearRampToValueAtTime(0.06, subNow + 0.04)
        gain2.gain.exponentialRampToValueAtTime(0.0001, subNow + duration - 0.1)
        osc2.connect(gain2)
        gain2.connect(subCtx.destination)
        osc2.start(subNow)
        osc2.stop(subNow + duration - 0.1)
      } catch {
        // Audio is optional for this first integration.
      }
    }, 100)
  } catch {
    // Audio is optional for this first integration.
  }
}

function playPop() {
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(150, now)
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.15)
    gain.gain.setValueAtTime(0.06, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.16)
  } catch {
    // Audio is optional for this first integration.
  }
}

type FloatingShape = {
  id: number
  top: number
  left: number
  size: number
  delay: number
  duration: number
  opacity: number
  rotation: number
}

export default function WelcomeModal({ onComplete, isOpen }: WelcomeModalProps) {
  const [step, setStep] = useState(1)
  const [nickname, setNickname] = useState('')
  const [avatar, setAvatar] = useState('🧸')
  const [themeId, setThemeId] = useState<WelcomeTheme>('marshmallow')
  const [elementsType, setElementsType] = useState<WelcomeElementsType>('hearts')
  const [intention, setIntention] = useState(INTENTIONS[1])
  const [customIntention, setCustomIntention] = useState('')
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [modalShapes, setModalShapes] = useState<FloatingShape[]>([])

  useEffect(() => {
    const list = Array.from({ length: 14 }).map((_, i) => ({
      id: i,
      top: Math.random() * 85 + 5,
      left: Math.random() * 90 + 5,
      size: Math.random() * 32 + 16,
      delay: Math.random() * -10,
      duration: Math.random() * 12 + 12,
      opacity: Math.random() * 0.15 + 0.08,
      rotation: Math.random() * 360,
    }))
    setModalShapes(list)
  }, [elementsType])

  if (!isOpen) return null

  const activeTheme = THEMES[themeId]

  const handleNextStep = () => {
    if (step < 3) {
      if (audioEnabled) playChime(440 + step * 100, 554.37 + step * 100, 0.6)
      setStep(step + 1)
      return
    }

    if (audioEnabled) playChime(523.25, 659.25, 1.2)
    onComplete({
      nickname: nickname.trim() || 'Ami Doux',
      avatar,
      theme: themeId,
      intention: customIntention.trim() || intention,
      elementsType,
      audioEnabled,
    })
  }

  const handlePrevStep = () => {
    if (step > 1) {
      if (audioEnabled) playPop()
      setStep(step - 1)
    }
  }

  const renderBackgroundShape = (shape: FloatingShape) => {
    const animationStyle: CSSProperties = {
      animation: `welcome-modal-float-slow ${shape.duration}s ease-in-out infinite`,
      animationDelay: `${shape.delay}s`,
      transform: `rotate(${shape.rotation}deg)`,
      top: `${shape.top}%`,
      left: `${shape.left}%`,
      width: `${shape.size}px`,
      height: `${shape.size}px`,
      opacity: shape.opacity,
    }

    if (elementsType === 'hearts') {
      return (
        <svg
          key={shape.id}
          className="pointer-events-none absolute transition-colors duration-1000"
          style={animationStyle}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d={SVG_HEART} />
        </svg>
      )
    }

    if (elementsType === 'stars') {
      return (
        <svg
          key={shape.id}
          className="pointer-events-none absolute transition-colors duration-1000"
          style={animationStyle}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d={SVG_STAR} />
        </svg>
      )
    }

    if (elementsType === 'clouds') {
      return (
        <svg
          key={shape.id}
          className="pointer-events-none absolute transition-colors duration-1000"
          style={animationStyle}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d={SVG_CLOUD} />
        </svg>
      )
    }

    return (
      <div
        key={shape.id}
        className="pointer-events-none absolute rounded-full border border-current transition-colors duration-1000"
        style={{ ...animationStyle, backgroundColor: 'rgba(255,255,255,0.05)' }}
      />
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-rose-900/10 p-4 backdrop-blur-md">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Quicksand:wght@400;500;600;700&display=swap');
        @keyframes welcome-modal-float-slow {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          50% { transform: translateY(-20px) rotate(10deg) scale(1.05); }
        }
        @keyframes welcome-modal-float-medium {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          50% { transform: translateY(-15px) rotate(-8deg) scale(1.03); }
        }
        @keyframes welcome-modal-pulse-gentle {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.04); opacity: 1; }
        }
        .welcome-modal-font { font-family: 'Quicksand', sans-serif; }
        .welcome-modal-display-font { font-family: 'Fredoka', 'Quicksand', sans-serif; }
        .welcome-modal-animate-float-slow { animation: welcome-modal-float-slow 8s ease-in-out infinite; }
        .welcome-modal-animate-float-medium { animation: welcome-modal-float-medium 6s ease-in-out infinite; }
        .welcome-modal-animate-pulse-gentle { animation: welcome-modal-pulse-gentle 3s ease-in-out infinite; }
      `}</style>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`welcome-modal-font relative w-full max-w-2xl overflow-hidden rounded-[3rem] border p-8 text-center shadow-2xl transition-colors duration-1000 md:p-12 ${activeTheme.modalBg} ${activeTheme.textColor} ${activeTheme.shadowColor}`}
        id="welcome-modal-container"
      >
        <div
          className={`pointer-events-none absolute inset-0 overflow-hidden select-none transition-colors duration-1000 ${
            themeId === 'lavender'
              ? 'text-purple-300/40'
              : themeId === 'peach'
                ? 'text-orange-300/40'
                : themeId === 'mint'
                  ? 'text-emerald-300/40'
                  : themeId === 'honey'
                    ? 'text-amber-300/40'
                    : 'text-rose-300/40'
          }`}
        >
          {modalShapes.map(renderBackgroundShape)}
        </div>

        <div className="pointer-events-none absolute -left-16 -top-16 size-36 rounded-full bg-pink-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 size-44 rounded-full bg-amber-200/30 blur-3xl" />

        <div className="relative z-10">
          <button
            onClick={() => {
              setAudioEnabled(!audioEnabled)
              playPop()
            }}
            id="toggle-audio-modal-btn"
            className="absolute right-0 top-0 rounded-2xl border border-transparent p-3 transition-all duration-300 hover:scale-110 hover:bg-white/50 active:scale-95"
            title="Activer/Désactiver le son"
            type="button"
          >
            {audioEnabled ? (
              <Volume2 className="size-5 text-current opacity-80" />
            ) : (
              <VolumeX className="size-5 text-current opacity-40" />
            )}
          </button>

          <div className="mb-8 mt-1 flex justify-center gap-2">
            {[1, 2, 3].map(num => (
              <div
                key={num}
                className={`h-2 rounded-full bg-current transition-all duration-500 ${
                  num === step ? 'w-8' : 'w-2 opacity-30'
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center"
              >
                <div className="welcome-modal-animate-pulse-gentle mb-4 inline-flex rounded-3xl bg-pink-100/60 p-4 text-rose-500">
                  <User className="size-10" />
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">Coucou toi 🧸</h2>
                <p className={`mx-auto mb-8 max-w-md text-base ${activeTheme.subtextColor}`}>
                  Entre dans un monde de calme. Pour commencer ce voyage doux, comment aimerais-tu que je
                  t&apos;appelle ?
                </p>

                <div className="w-full max-w-sm space-y-6">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Ton joli prénom ou surnom..."
                      value={nickname}
                      onChange={event => setNickname(event.target.value)}
                      maxLength={18}
                      id="nickname-input-field"
                      className={`w-full rounded-2xl border-2 bg-white/75 px-6 py-4 text-center text-lg font-medium outline-none transition-all placeholder-current/40 hover:border-pink-200 focus:border-pink-400 ${
                        nickname ? 'border-pink-300 shadow-lg shadow-pink-100/50' : 'border-current/15'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="mb-3 block text-xs font-semibold uppercase tracking-wider opacity-60">
                      Choisis ta petite icône de douceur :
                    </label>
                    <div className="grid grid-cols-5 gap-2 px-1">
                      {AVATARS.map(av => (
                        <button
                          key={av.char}
                          type="button"
                          onClick={() => {
                            setAvatar(av.char)
                            if (audioEnabled) playPop()
                          }}
                          id={`avatar-selector-${av.label}`}
                          className={`rounded-2xl p-3 text-2xl transition-all duration-300 hover:scale-110 ${
                            avatar === av.char
                              ? 'scale-110 border-2 border-pink-300 bg-white shadow-md'
                              : 'border border-transparent bg-white/30 opacity-60 hover:opacity-100'
                          }`}
                          title={av.label}
                        >
                          {av.char}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center"
              >
                <div className="welcome-modal-animate-float-medium mb-4 inline-flex rounded-3xl bg-amber-100/60 p-4 text-amber-500">
                  <Sunset className="size-10" />
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">Crée ton cocon parfait</h2>
                <p className={`mx-auto mb-8 max-w-md text-base ${activeTheme.subtextColor}`}>
                  Quelle couleur pastel et quels motifs de fond apaisent le plus ton esprit en ce moment ?
                </p>

                <div className="w-full max-w-md space-y-6">
                  <div>
                    <span className="mb-3 block text-xs font-semibold uppercase tracking-wider opacity-60">
                      Teinte de l&apos;ambiance :
                    </span>
                    <div className="flex flex-wrap justify-center gap-3">
                      {Object.values(THEMES).map(theme => (
                        <button
                          key={theme.id}
                          onClick={() => {
                            setThemeId(theme.id)
                            if (audioEnabled) playChime(400, 500, 0.4)
                          }}
                          id={`theme-btn-${theme.id}`}
                          className={`flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold transition-all duration-300 hover:scale-105 active:scale-95 ${
                            themeId === theme.id
                              ? 'scale-105 border-current/40 bg-white text-current shadow-sm'
                              : 'border-transparent bg-white/20 opacity-70 hover:bg-white/40 hover:opacity-100'
                          }`}
                          type="button"
                        >
                          <span className={`size-3.5 rounded-full ${theme.accentBg}`} />
                          {theme.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="mb-3 block text-xs font-semibold uppercase tracking-wider opacity-60">
                      Motifs flottants animés en arrière-plan :
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { id: 'hearts', label: 'Cœurs ❤️', icon: Heart },
                        { id: 'stars', label: 'Étoiles ✨', icon: Sparkles },
                        { id: 'clouds', label: 'Nuages ☁️', icon: Compass },
                        { id: 'bubbles', label: 'Bulles 🫧', icon: Sunset },
                      ].map(item => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setElementsType(item.id as WelcomeElementsType)
                            if (audioEnabled) playPop()
                          }}
                          id={`elements-type-btn-${item.id}`}
                          className={`flex flex-col items-center justify-center rounded-2xl p-3 transition-all duration-300 ${
                            elementsType === item.id
                              ? 'scale-105 border-2 border-current/25 bg-white shadow-md'
                              : 'border border-transparent bg-white/20 opacity-60 hover:opacity-100'
                          }`}
                          type="button"
                        >
                          <item.icon className="mb-1 size-5 text-current" />
                          <span className="text-xs font-medium">{item.label.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center"
              >
                <div className="welcome-modal-animate-float-slow mb-4 inline-flex rounded-3xl bg-purple-100/60 p-4 text-purple-500">
                  <Sparkles className="size-10" />
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">
                  Une petite affirmation rituelle
                </h2>
                <p className={`mx-auto mb-6 max-w-md text-base ${activeTheme.subtextColor}`}>
                  Ancre ton esprit avec une intention réconfortante pour cette session calme. Quelle phrase te
                  parle le plus ?
                </p>

                <div className="w-full max-w-lg space-y-4">
                  <div className="flex max-h-[190px] flex-col gap-2 overflow-y-auto pr-2">
                    {INTENTIONS.map((preset, idx) => (
                      <button
                        key={preset}
                        onClick={() => {
                          setIntention(preset)
                          setCustomIntention('')
                          if (audioEnabled) playPop()
                        }}
                        id={`intention-preset-btn-${idx}`}
                        className={`rounded-xl border px-4 py-3 text-left text-sm transition-all duration-300 ${
                          intention === preset && !customIntention
                            ? 'border-current/30 bg-white font-medium shadow-sm'
                            : 'border-transparent bg-white/20 opacity-75 hover:bg-white/30 hover:opacity-100'
                        }`}
                        type="button"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-wider opacity-60">
                      Ou écris ta propre intention personnalisée :
                    </span>
                    <input
                      type="text"
                      placeholder="Ex: Être tranquille et respirer doucement..."
                      value={customIntention}
                      onChange={event => setCustomIntention(event.target.value)}
                      maxLength={80}
                      id="custom-intention-input"
                      className="w-full rounded-xl border-2 border-dashed border-current/20 bg-white/40 px-4 py-3 text-sm text-current outline-none transition-colors placeholder-current/40 focus:border-current/45 focus:bg-white"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 flex items-center justify-between gap-4 border-t border-current/10 pt-6">
            <button
              onClick={handlePrevStep}
              disabled={step === 1}
              id="modal-prev-btn"
              className={`flex select-none items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold transition-all ${
                step === 1
                  ? 'pointer-events-none opacity-0'
                  : 'cursor-pointer bg-white/30 hover:scale-105 hover:bg-white/50 active:scale-95'
              }`}
              type="button"
            >
              <ArrowLeft className="size-4" />
              Retour
            </button>

            <button
              onClick={handleNextStep}
              id="modal-next-btn"
              className={`flex cursor-pointer select-none items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-semibold shadow-md transition-all hover:scale-105 active:scale-95 ${activeTheme.accentBg} ${activeTheme.accentText} ${activeTheme.accentHover}`}
              type="button"
            >
              {step === 3 ? (
                <>
                  Commencer
                  <Check className="size-4" />
                </>
              ) : (
                <>
                  Continuer
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
