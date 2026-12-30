import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { authClient } from '@/lib/auth-client'
import type { WizardData } from './types'
import { isValidUrl } from './isValidUrl'
import Step1Identity from './steps/Step1Identity'
import Step2Format from './steps/Step2Format'
import Step3Words from './steps/Step3Words'
import Step4Review from './steps/Step4Review'
import './testimonial.css'

export interface TestimonialWizardProps {
  userName: string
  userAvatar?: string
  offerSlug?: string
  offerType?: string
}

const TOTAL_STEPS = 4

export default function TestimonialWizard({ userName, userAvatar, offerSlug, offerType }: TestimonialWizardProps) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<Partial<WizardData>>({
    name: userName,
    avatar: userAvatar,
    offerSlugs: offerSlug ? [offerSlug] : undefined,
    offerType,
  })
  const [savedName, setSavedName] = useState(userName)
  const [isSavingName, setIsSavingName] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateData = (patch: Partial<WizardData>) => setData(current => ({ ...current, ...patch }))

  const hasWords = data.type === 'video' ? isValidUrl(data.videoUrl ?? '') : (data.quote?.trim().length ?? 0) >= 10
  const canContinue = step === 1 ? Boolean(data.name?.trim()) && !isSavingName : hasWords && (data.rating ?? 0) >= 1

  const goTo = (next: number) => {
    setError(null)
    setStep(next)
  }

  /** L'avis est signé avec le nom du compte : un nom choisi ici y est d'abord enregistré. */
  const handleContinue = async () => {
    const name = data.name?.trim() ?? ''
    if (step === 1 && name !== savedName) {
      setError(null)
      setIsSavingName(true)
      try {
        const result = await authClient.updateUser({ name })
        if (result.error) throw new Error('update_failed')
        setSavedName(name)
        updateData({ name })
      } catch {
        setError('Ton nom n’est pas enregistré. Réessaie dans un instant.')
        return
      } finally {
        setIsSavingName(false)
      }
    }
    goTo(step + 1)
  }

  const handleSelectFormat = (type: 'text' | 'video') => {
    if (type !== data.type) updateData({ type, quote: undefined, videoUrl: undefined, videoDuration: undefined })
    goTo(3)
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      const response = await fetch('/bff/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      })
      if (response.ok) setIsFinished(true)
      else if (response.status === 401) setError('Reconnecte-toi, puis envoie ton avis.')
      else if (response.status === 400) setError('Il y a une petite erreur dans ton avis. Reviens en arrière pour le vérifier.')
      else setError('Ton avis n’est pas parti. Réessaie dans un instant.')
    } catch {
      setError('Ton avis n’est pas parti. Vérifie ta connexion, puis réessaie.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isFinished) {
    return (
      <motion.div
        className="review"
        role="status"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        <img src="/love-coin.svg" alt="" width="104" />
        <div>
          <h2>Merci pour tes mots !</h2>
          <p className="soft-note">
            Je les lis avec attention. Tes {data.type === 'video' ? 60 : 30} Love Coins arrivent dès que ton avis est publié.
          </p>
        </div>
        <div><a className="soft-button" href="/auth/settings">Retour à mon compte</a></div>
      </motion.div>
    )
  }

  return (
    <div className="review">
      <div className="review-steps">
        Étape {step} sur {TOTAL_STEPS}
        <span aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }, (_, index) => <i key={index} className={index + 1 === step ? 'is-current' : undefined} />)}
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          className="review-step"
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -20, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {step === 1 && <Step1Identity data={{ name: data.name ?? userName, role: data.role, avatar: data.avatar }} asksName={!userName} onUpdate={updateData} />}
          {step === 2 && <Step2Format onSelect={handleSelectFormat} />}
          {step === 3 && <Step3Words data={data} onUpdate={updateData} />}
          {step === 4 && <Step4Review data={data} />}
        </motion.div>
      </AnimatePresence>

      {error && <p className="auth-form__error" role="alert">{error}</p>}

      <div className="review-nav">
        {step === TOTAL_STEPS ? (
          <button type="button" className="soft-button" disabled={isSubmitting} onClick={() => void handleSubmit()}>
            {isSubmitting ? 'J’envoie ton avis…' : 'Envoyer mon avis'}
          </button>
        ) : step !== 2 && (
          <button type="button" className="soft-button" disabled={!canContinue} onClick={() => void handleContinue()}>Continuer</button>
        )}
        {step > 1 && <button type="button" className="soft-link" disabled={isSubmitting} onClick={() => goTo(step - 1)}>Revenir</button>}
      </div>
    </div>
  )
}
