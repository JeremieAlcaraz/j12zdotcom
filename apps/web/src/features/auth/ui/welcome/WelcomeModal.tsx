import { AnimatePresence, motion } from 'motion/react'
import { Camera, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { optimizeAvatarForUpload } from '../avatar.utils'
import { playChime, playPop } from './welcome-modal.audio'
import { LOVE_COINS_GUIDE_HREF, SVG_HEART } from './welcome-modal.data'
import type { FloatingShape, WelcomeModalProps } from './welcome-modal.types'
import '../account-page.css'
import '../dialogs.css'

const STEP_MOTION = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
  transition: { duration: 0.4 },
}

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
        setAvatarError('Cette image est trop lourde. Choisis-en une de moins de 10 Mo.')
      } else if (error instanceof Error && error.message === 'gif_too_large') {
        setAvatarError('Ce GIF est trop lourd. Choisis-en un de moins de 4 Mo.')
      } else if (error instanceof Error && error.message === 'invalid_type') {
        setAvatarError('Choisis une image JPG, PNG, GIF ou WebP.')
      } else {
        setAvatarError('Cette image ne s’ouvre pas. Essaie avec une autre.')
      }
    } finally {
      setIsAvatarLoading(false)
    }
  }

  const handleNextStep = () => {
    if (audioEnabled) playChime(440, 554.37, 0.6)
    setStep(2)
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

  return (
    <div className="soft-dialog-backdrop">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="soft-dialog"
        id="welcome-modal-container"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
      >
        <div className="welcome-hearts" aria-hidden="true">
          {modalShapes.map(shape => (
            <svg
              key={shape.id}
              viewBox="0 0 24 24"
              fill="currentColor"
              style={{
                top: `${shape.top}%`,
                left: `${shape.left}%`,
                width: shape.size,
                height: shape.size,
                opacity: shape.opacity,
                rotate: `${shape.rotation}deg`,
                animationDuration: `${shape.duration}s`,
                animationDelay: `${shape.delay}s`,
              }}
            >
              <path d={SVG_HEART} />
            </svg>
          ))}
        </div>

        <div className="welcome-body">
          <div className="welcome-dots" role="img" aria-label={`Étape ${step} sur ${totalSteps}`}>
            {Array.from({ length: totalSteps }, (_, index) => (
              <i key={index} className={index + 1 === step ? 'is-current' : undefined} />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step1" {...STEP_MOTION}>
                <div className="account-avatar">
                  <div className="account-disc">
                    {avatarImage && <img src={avatarImage} alt="Ta photo" />}
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    hidden
                    onChange={event => void handleAvatarSelected(event.target.files?.[0])}
                  />
                  <button
                    type="button"
                    className="account-camera"
                    aria-label="Changer ma photo"
                    disabled={isAvatarLoading}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Camera aria-hidden="true" />
                  </button>
                </div>
                <h2 id="welcome-title">Bienvenue ! On t’appelle comment ?</h2>
                <p className="soft-dialog__text">C’est le nom que les autres verront.</p>
                {avatarError && <p className="account-error" role="alert">{avatarError}</p>}
                <label>
                  Ton prénom ou ton surnom
                  <input
                    type="text"
                    className="soft-field"
                    placeholder="Camille"
                    value={nickname}
                    onChange={event => setNickname(event.target.value)}
                    maxLength={18}
                    id="nickname-input-field"
                  />
                </label>
                <div className="soft-dialog__actions">
                  <button type="button" id="modal-next-btn" className="soft-button" onClick={handleNextStep}>Continuer</button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" {...STEP_MOTION}>
                <img className="welcome-ticket" src="/ticket-free.svg" alt="Ticket Rose" />
                <h2 id="welcome-title">Ton Ticket Rose est arrivé</h2>
                <p className="soft-dialog__text">Il t’ouvre la porte d’un atelier en ligne, gratuitement. Un nouveau arrive chaque mois.</p>
                <div className="soft-dialog__actions">
                  <button
                    type="button"
                    id="modal-next-btn"
                    className="soft-button"
                    disabled={isCompleting}
                    onClick={() => (eventContext ? setStep(3) : void handleComplete())}
                  >
                    {eventContext ? 'Continuer' : 'Choisir mon atelier'}
                  </button>
                  <a className="soft-link" href={LOVE_COINS_GUIDE_HREF}>Comment marchent les tickets ?</a>
                </div>
              </motion.div>
            )}

            {step === 3 && eventContext && (
              <motion.div key="step3" {...STEP_MOTION}>
                <h2 id="welcome-title">Je te garde une place ?</h2>
                <p className="soft-dialog__text">Tu venais pour cet atelier. Ton Ticket Rose te permet d’y aller.</p>
                <div className="welcome-event">
                  {eventContext.image && <img src={eventContext.image} alt="" />}
                  <div>
                    <h3>{eventContext.title}</h3>
                    <p>{[eventContext.dateLabel, eventContext.format].filter(Boolean).join(', ')}</p>
                  </div>
                </div>
                <div className="soft-dialog__actions">
                  <button type="button" id="modal-next-btn" className="soft-button" disabled={isCompleting} onClick={() => void handleComplete('confirm')}>
                    Oui, je viens
                  </button>
                  <button type="button" className="soft-button soft-button--outline" disabled={isCompleting} onClick={() => void handleComplete('decline')}>
                    Je vais y réfléchir
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          id="toggle-audio-modal-btn"
          className="soft-dialog__close"
          aria-label={audioEnabled ? 'Couper le son' : 'Mettre le son'}
          onClick={() => {
            setAudioEnabled(!audioEnabled)
            playPop()
          }}
        >
          {audioEnabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
      </motion.div>
    </div>
  )
}
