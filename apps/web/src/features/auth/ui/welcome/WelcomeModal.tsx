import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Camera, Calendar, Gift, Ticket, Video, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'

import { optimizeAvatarForUpload } from '../avatar.utils'
import { playChime, playPop } from './welcome-modal.audio'
import { LOVE_COINS_GUIDE_HREF, SVG_HEART, TODOUX_TICKET_FREE_IMAGE, WELCOME_THEME_VARS } from './welcome-modal.data'
import type { FloatingShape, WelcomeModalProps } from './welcome-modal.types'

export default function WelcomeModal({ onComplete, isOpen, initialAvatarUrl, eventContext }: WelcomeModalProps) {
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(1)
  const [nickname, setNickname] = useState('')
  const [avatarImage, setAvatarImage] = useState<string | undefined>(initialAvatarUrl)
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [isAvatarLoading, setIsAvatarLoading] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [isCompleting, setIsCompleting] = useState(false)
  const [modalShapes, setModalShapes] = useState<FloatingShape[]>([])

  useEffect(() => {
    setAvatarImage(initialAvatarUrl)
  }, [initialAvatarUrl])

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
  }, [])

  if (!isOpen) return null

  const welcomeThemeStyle = WELCOME_THEME_VARS as CSSProperties
  const displayNickname = nickname.trim() || 'Ami doux'
  const totalSteps = eventContext ? 3 : 2

  const handleAvatarSelected = async (file: File | undefined) => {
    if (!file) return

    setAvatarError(null)
    setIsAvatarLoading(true)

    try {
      const image = await optimizeAvatarForUpload(file)
      setAvatarImage(image)
      if (audioEnabled) playPop()
    } catch (error) {
      if (error instanceof Error && error.message === 'too_large_hard') {
        setAvatarError('Image trop lourde (max 10 Mo).')
      } else if (error instanceof Error && error.message === 'gif_too_large') {
        setAvatarError('GIF trop lourd (max 4 Mo pour conserver l’animation).')
      } else if (error instanceof Error && error.message === 'invalid_type') {
        setAvatarError('Format non supporté. Utilise JPG, PNG, GIF ou WebP.')
      } else {
        setAvatarError('Impossible de préparer cette image pour le moment.')
      }
    } finally {
      setIsAvatarLoading(false)
    }
  }

  const handleNextStep = () => {
    if (step === 1) {
      if (audioEnabled) playChime(440, 554.37, 0.6)
      setStep(2)
    }
  }

  const handleComplete = async (eventParticipationDecision?: 'confirm' | 'decline') => {
    setIsCompleting(true)
    if (audioEnabled) playChime(523.25, 659.25, 1.2)

    await onComplete({
      nickname: displayNickname,
      avatarImage,
      audioEnabled,
      eventParticipationDecision,
    })

    setIsCompleting(false)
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--ds-primary)_10%,transparent)] p-4 backdrop-blur-md">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Quicksand:wght@400;500;600;700&display=swap');
        @keyframes welcome-modal-float-slow {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          50% { transform: translateY(-20px) rotate(10deg) scale(1.05); }
        }
        @keyframes welcome-modal-pulse-gentle {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.04); opacity: 1; }
        }
        .welcome-modal-font { font-family: 'Quicksand', sans-serif; }
        .welcome-modal-display-font { font-family: 'Fredoka', 'Quicksand', sans-serif; }
        .welcome-modal-animate-pulse-gentle { animation: welcome-modal-pulse-gentle 3s ease-in-out infinite; }
        .welcome-modal-surface {
          background: color-mix(in srgb, var(--ds-bg) 86%, white 14%);
          border-color: color-mix(in srgb, var(--welcome-accent) 22%, var(--ds-border));
          color: var(--welcome-accent-strong);
          box-shadow: 0 28px 90px -42px color-mix(in srgb, var(--welcome-accent) 55%, black);
        }
        .welcome-modal-muted { color: color-mix(in srgb, var(--welcome-accent-strong) 72%, transparent); }
        .welcome-modal-icon-soft { background: var(--welcome-accent-soft); color: var(--welcome-accent); }
        .welcome-modal-avatar-ring {
          background: color-mix(in srgb, var(--ds-bg) 72%, white 28%);
          box-shadow: 0 18px 34px -24px color-mix(in srgb, var(--welcome-accent) 70%, black);
        }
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
        <div className="pointer-events-none absolute inset-0 overflow-hidden text-[var(--welcome-shape)] select-none transition-colors duration-1000">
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
            {Array.from({ length: totalSteps }, (_, index) => index + 1).map(num => (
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
                <div className="relative mb-5">
                  <div className="welcome-modal-avatar-ring size-28 overflow-hidden rounded-[2rem] border-2 border-[color-mix(in_srgb,var(--welcome-accent)_22%,var(--ds-border))] p-1">
                    <img
                      src={avatarImage}
                      alt="Ton image de profil"
                      className="size-full rounded-[1.7rem] object-cover"
                    />
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="sr-only"
                    onChange={event => void handleAvatarSelected(event.target.files?.[0])}
                  />
                  <button
                    type="button"
                    className="welcome-modal-primary welcome-modal-focus absolute -bottom-2 -right-2 flex size-11 items-center justify-center rounded-2xl transition-all hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-70"
                    aria-label="Changer l’image de profil"
                    title="Changer l’image de profil"
                    disabled={isAvatarLoading}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Camera className="size-5" />
                  </button>
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">
                  Ton petit nom ici ✨
                </h2>
                <p className="welcome-modal-muted mx-auto mb-5 max-w-md text-base">
                  Choisis le surnom que les autres verront sur ton profil.
                </p>
                {avatarError ? (
                  <p className="mb-4 rounded-2xl bg-error/10 px-4 py-2 text-sm font-medium text-error">
                    {avatarError}
                  </p>
                ) : null}

                <div className="w-full max-w-sm space-y-6">
                  <input
                    type="text"
                    placeholder="Ton surnom"
                    value={nickname}
                    onChange={event => setNickname(event.target.value)}
                    maxLength={18}
                    id="nickname-input-field"
                    className={`welcome-modal-focus w-full rounded-2xl border-2 px-6 py-4 text-center text-lg font-medium outline-none transition-all placeholder-current/40 ${
                      nickname ? 'welcome-modal-selected' : 'welcome-modal-control'
                    }`}
                  />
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
                <div className="mb-5 flex w-full justify-center">
                  <img
                    src={TODOUX_TICKET_FREE_IMAGE}
                    alt="Todoux tient un ticket rose offert"
                    className="h-auto w-full max-w-[15rem] drop-shadow-[0_18px_34px_color-mix(in_srgb,var(--welcome-accent)_24%,transparent)] md:max-w-[17rem]"
                    loading="eager"
                  />
                </div>

                <div className="welcome-modal-icon-soft mb-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold uppercase tracking-[0.12em]">
                  <Ticket className="size-4" />
                  Ticket rose offert
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">
                  Todoux t’a gardé un ticket rose 🎟️
                </h2>
                <p className="welcome-modal-muted mx-auto mb-5 max-w-md text-base">
                  {displayNickname}, tu as reçu un ticket rose pour participer gratuitement à un événement de la communauté.
                </p>
                <a
                  href={LOVE_COINS_GUIDE_HREF}
                  className="welcome-modal-focus inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold underline-offset-4 hover:underline"
                >
                  <Gift className="size-4" />
                  En savoir plus sur les tickets
                </a>
              </motion.div>
            )}

            {step === 3 && eventContext && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center"
              >
                <div className="welcome-modal-icon-soft mb-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold uppercase tracking-[0.12em]">
                  <Ticket className="size-4" />
                  Ton intention est gardée
                </div>

                <h2 className="welcome-modal-display-font mb-3 text-3xl font-bold tracking-tight md:text-4xl">
                  Tu veux utiliser ton ticket maintenant ?
                </h2>
                <p className="welcome-modal-muted mx-auto mb-6 max-w-md text-base">
                  Tu venais pour cet événement. Todoux peut valider ta participation avec ton ticket rose.
                </p>

                <div className="welcome-modal-selected w-full max-w-md overflow-hidden rounded-[2rem] border-2 p-3 text-left">
                  {eventContext.image ? (
                    <img
                      src={eventContext.image}
                      alt=""
                      className="mb-4 aspect-[16/9] w-full rounded-[1.5rem] object-cover"
                    />
                  ) : null}
                  <div className="space-y-3 px-2 pb-2">
                    <h3 className="welcome-modal-display-font text-xl font-bold leading-tight">
                      {eventContext.title}
                    </h3>
                    <div className="welcome-modal-muted flex flex-wrap gap-3 text-sm font-semibold">
                      {eventContext.dateLabel ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="size-4" />
                          {eventContext.dateLabel}
                        </span>
                      ) : null}
                      {eventContext.format ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Video className="size-4" />
                          {eventContext.format}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 flex flex-wrap items-center justify-end gap-3 border-t border-current/10 pt-6">
            {step === 1 ? (
              <button
                onClick={handleNextStep}
                id="modal-next-btn"
                className="welcome-modal-primary welcome-modal-focus flex cursor-pointer select-none items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-semibold transition-all hover:scale-105 active:scale-95"
                type="button"
              >
                Continuer
                <ArrowRight className="size-4" />
              </button>
            ) : null}

            {step === 2 && eventContext ? (
              <button
                onClick={() => setStep(3)}
                id="modal-next-btn"
                className="welcome-modal-primary welcome-modal-focus flex cursor-pointer select-none items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-semibold transition-all hover:scale-105 active:scale-95"
                type="button"
              >
                Continuer
                <ArrowRight className="size-4" />
              </button>
            ) : null}

            {step === 2 && !eventContext ? (
              <button
                onClick={() => void handleComplete()}
                id="modal-next-btn"
                className="welcome-modal-primary welcome-modal-focus flex cursor-pointer select-none items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-70"
                disabled={isCompleting}
                type="button"
              >
                Voir les prochains événements
                <ArrowRight className="size-4" />
              </button>
            ) : null}

            {step === 3 && eventContext ? (
              <>
                <button
                  onClick={() => void handleComplete('decline')}
                  className="welcome-modal-focus rounded-2xl px-5 py-3 text-sm font-semibold transition-all hover:bg-[color-mix(in_srgb,var(--ds-bg)_55%,transparent)] disabled:cursor-wait disabled:opacity-70"
                  disabled={isCompleting}
                  type="button"
                >
                  Euh non, je vais y réfléchir
                </button>
                <button
                  onClick={() => void handleComplete('confirm')}
                  id="modal-next-btn"
                  className="welcome-modal-primary welcome-modal-focus flex cursor-pointer select-none items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:cursor-wait disabled:opacity-70"
                  disabled={isCompleting}
                  type="button"
                >
                  Oui, je le veux !
                  <ArrowRight className="size-4" />
                </button>
              </>
            ) : null}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
