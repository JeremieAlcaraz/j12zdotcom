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

import { playChime, playPop } from './welcome-modal.audio'
import { AVATARS, INTENTIONS, SVG_CLOUD, SVG_HEART, SVG_STAR, THEMES } from './welcome-modal.data'
import type { FloatingShape, WelcomeElementsType, WelcomeModalProps, WelcomeTheme } from './welcome-modal.types'

export default function WelcomeModal({ onComplete, isOpen }: WelcomeModalProps) {
  const [step, setStep] = useState(1)
  const [nickname, setNickname] = useState('')
  const [avatar, setAvatar] = useState('🧸')
  const [themeId, setThemeId] = useState<WelcomeTheme>('marshmallow')
  const [elementsType, setElementsType] = useState<WelcomeElementsType>('hearts')
  const [intention, setIntention] = useState<string>(INTENTIONS[1])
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
  const welcomeThemeStyle = activeTheme.vars as CSSProperties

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--ds-primary)_10%,transparent)] p-4 backdrop-blur-md">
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
        .welcome-modal-surface {
          background: color-mix(in srgb, var(--ds-bg) 86%, white 14%);
          border-color: color-mix(in srgb, var(--welcome-accent) 22%, var(--ds-border));
          color: var(--welcome-accent-strong);
          box-shadow: 0 28px 90px -42px color-mix(in srgb, var(--welcome-accent) 55%, black);
        }
        .welcome-modal-muted { color: color-mix(in srgb, var(--welcome-accent-strong) 72%, transparent); }
        .welcome-modal-icon-soft { background: var(--welcome-accent-soft); color: var(--welcome-accent); }
        .welcome-modal-control {
          background: color-mix(in srgb, var(--ds-bg) 62%, transparent);
          border-color: color-mix(in srgb, var(--welcome-accent) 24%, var(--ds-border));
        }
        .welcome-modal-control:hover { background: color-mix(in srgb, var(--ds-bg) 78%, transparent); }
        .welcome-modal-selected {
          background: color-mix(in srgb, var(--ds-bg) 88%, white 12%);
          border-color: color-mix(in srgb, var(--welcome-accent) 52%, var(--ds-border));
          box-shadow: 0 14px 26px -20px color-mix(in srgb, var(--welcome-accent) 65%, black);
        }
        .welcome-modal-primary {
          background: color-mix(in srgb, var(--welcome-accent) 62%, var(--ds-text));
          color: var(--ds-bg);
          box-shadow: 0 14px 28px -18px color-mix(in srgb, var(--welcome-accent) 75%, black);
        }
        .welcome-modal-primary:hover { background: color-mix(in srgb, var(--welcome-accent) 52%, var(--ds-text)); }
        .welcome-modal-focus:focus-visible {
          outline: 2px solid color-mix(in srgb, var(--welcome-accent) 58%, transparent);
          outline-offset: 3px;
        }
      `}</style>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="welcome-modal-font welcome-modal-surface relative w-full max-w-2xl overflow-hidden rounded-[3rem] border p-8 text-center transition-colors duration-1000 md:p-12"
        id="welcome-modal-container"
        style={welcomeThemeStyle}
      >
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden text-[var(--welcome-shape)] select-none transition-colors duration-1000"
        >
          {modalShapes.map(renderBackgroundShape)}
        </div>

        <div className="pointer-events-none absolute -left-16 -top-16 size-36 rounded-full bg-[var(--welcome-glow-a)] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 size-44 rounded-full bg-[var(--welcome-glow-b)] blur-3xl" />

        <div className="relative z-10">
          <button
            onClick={() => {
              setAudioEnabled(!audioEnabled)
              playPop()
            }}
            id="toggle-audio-modal-btn"
            className="welcome-modal-focus absolute right-0 top-0 rounded-2xl border border-transparent p-3 transition-all duration-300 hover:scale-110 hover:bg-[color-mix(in_srgb,var(--ds-bg)_55%,transparent)] active:scale-95"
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
                <div className="welcome-modal-animate-pulse-gentle welcome-modal-icon-soft mb-4 inline-flex rounded-3xl p-4">
                  <User className="size-10" />
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">Coucou toi 🧸</h2>
                <p className="welcome-modal-muted mx-auto mb-8 max-w-md text-base">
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
                      className={`welcome-modal-focus w-full rounded-2xl border-2 px-6 py-4 text-center text-lg font-medium outline-none transition-all placeholder-current/40 ${
                        nickname ? 'welcome-modal-selected' : 'welcome-modal-control'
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
                          className={`welcome-modal-focus rounded-2xl p-3 text-2xl transition-all duration-300 hover:scale-110 ${
                            avatar === av.char
                              ? 'welcome-modal-selected scale-110 border-2'
                              : 'welcome-modal-control border opacity-60 hover:opacity-100'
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
                <div className="welcome-modal-animate-float-medium welcome-modal-icon-soft mb-4 inline-flex rounded-3xl p-4">
                  <Sunset className="size-10" />
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">Crée ton cocon parfait</h2>
                <p className="welcome-modal-muted mx-auto mb-8 max-w-md text-base">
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
                          className={`welcome-modal-focus flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold transition-all duration-300 hover:scale-105 active:scale-95 ${
                            themeId === theme.id
                              ? 'welcome-modal-selected scale-105'
                              : 'welcome-modal-control opacity-70 hover:opacity-100'
                          }`}
                          type="button"
                        >
                          <span className="size-3.5 rounded-full bg-[var(--welcome-accent)]" style={theme.vars} />
                          {theme.label}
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
                          className={`welcome-modal-focus flex flex-col items-center justify-center rounded-2xl p-3 transition-all duration-300 ${
                            elementsType === item.id
                              ? 'welcome-modal-selected scale-105 border-2'
                              : 'welcome-modal-control border opacity-60 hover:opacity-100'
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
                <div className="welcome-modal-animate-float-slow welcome-modal-icon-soft mb-4 inline-flex rounded-3xl p-4">
                  <Sparkles className="size-10" />
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">
                  Une petite affirmation rituelle
                </h2>
                <p className="welcome-modal-muted mx-auto mb-6 max-w-md text-base">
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
                        className={`welcome-modal-focus rounded-xl border px-4 py-3 text-left text-sm transition-all duration-300 ${
                          intention === preset && !customIntention
                            ? 'welcome-modal-selected font-medium'
                            : 'welcome-modal-control opacity-75 hover:opacity-100'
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
                      className="welcome-modal-focus welcome-modal-control w-full rounded-xl border-2 border-dashed px-4 py-3 text-sm text-current outline-none transition-colors placeholder-current/40 focus:bg-[color-mix(in_srgb,var(--ds-bg)_88%,white_12%)]"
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
                  : 'welcome-modal-control welcome-modal-focus cursor-pointer hover:scale-105 active:scale-95'
              }`}
              type="button"
            >
              <ArrowLeft className="size-4" />
              Retour
            </button>

            <button
              onClick={handleNextStep}
              id="modal-next-btn"
              className="welcome-modal-primary welcome-modal-focus flex cursor-pointer select-none items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-semibold transition-all hover:scale-105 active:scale-95"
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
