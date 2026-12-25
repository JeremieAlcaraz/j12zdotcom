import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import type { WizardData } from './types'
import ProgressBar from './ProgressBar'
import Step1Identity from './steps/Step1Identity'
import Step2Format from './steps/Step2Format'
import Step2Written from './steps/Step2Written'
import Step2VideoUrl from './steps/Step2VideoUrl'
import Step3Rating from './steps/Step3Rating'
import Step4Review from './steps/Step4Review'

export interface TestimonialWizardProps {
  userName: string
  userAvatar?: string
  offerSlug?: string
  offerType?: string
}

function isValidUrl(val: string): boolean {
  if (!val) return false
  try {
    new URL(val)
    return true
  } catch {
    return false
  }
}

export default function TestimonialWizard({ userName, userAvatar, offerSlug, offerType }: TestimonialWizardProps) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<Partial<WizardData>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Init from props on mount
  useEffect(() => {
    setData({
      name: userName,
      avatar: userAvatar,
      offerSlugs: offerSlug ? [offerSlug] : undefined,
      offerType,
    })
  }, [])

  const updateData = (patch: Partial<WizardData>) => {
    setData((prev) => ({ ...prev, ...patch }))
  }

  const isStepValid = (): boolean => {
    switch (step) {
      case 1:
        return (data.name?.length ?? 0) > 0
      case 2:
        return (
          (data.type === 'text' && (data.quote?.length ?? 0) >= 10) ||
          (data.type === 'video' && isValidUrl(data.videoUrl ?? ''))
        )
      case 3:
        return (data.rating ?? 0) >= 1
      default:
        return true
    }
  }

  const handleNext = () => setStep((s) => Math.min(4, s + 1))
  const handleBack = () => {
    setError(null)
    setStep((s) => Math.max(1, s - 1))
  }

  const handleChangeFormat = () => {
    // Reset content fields and stay on step 2 — Step2Format shown when type is undefined
    updateData({ type: undefined, quote: undefined, videoUrl: undefined, videoDuration: undefined })
  }

  const handleSelectFormat = (type: 'text' | 'video') => {
    // Reset sibling fields on format change
    updateData({ type, quote: undefined, videoUrl: undefined, videoDuration: undefined })
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/bff/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        if (res.status === 401) throw new Error('Tu dois être connecté pour soumettre un témoignage.')
        if (res.status === 400) throw new Error('Les données envoyées sont invalides. Vérifie le formulaire.')
        throw new Error('Une erreur est survenue. Réessaie dans quelques instants.')
      }
      setIsFinished(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isFinished) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          className="max-w-md w-full rounded-[40px] p-12 text-center space-y-6"
          style={{
            backgroundColor: 'var(--event-card-bg)',
            border: '1.5px solid var(--card-border)',
            boxShadow: 'var(--card-shadow-xl)',
          }}
        >
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center mx-auto"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)',
              color: 'var(--ds-primary-ink)',
            }}
          >
            <Sparkles size={48} />
          </div>
          <h2 className="text-3xl font-bold font-display">Merci ! Ton témoignage est en cours de validation. 💜</h2>
          <p style={{ color: 'var(--card-text-muted)' }}>
            Tu recevras tes{' '}
            <span className="font-bold" style={{ color: 'var(--ds-primary-ink)' }}>
              {data.type === 'video' ? 60 : 30} Love Coins
            </span>{' '}
            dès approbation.
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 sm:p-12">
      <div className="w-full max-w-4xl space-y-8">
        {/* Header & progress */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <span
              className="text-sm font-bold uppercase tracking-widest"
              style={{ color: 'var(--ds-primary-ink)' }}
            >
              Étape {step} sur 4
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className="h-2 rounded-full transition-all duration-300"
                  style={{
                    width: s === step ? '24px' : '8px',
                    backgroundColor: s === step ? 'var(--ds-primary)' : 'var(--card-border)',
                  }}
                />
              ))}
            </div>
          </div>
          <ProgressBar currentStep={step} totalSteps={4} />
        </div>

        {/* Step content */}
        <div className="relative min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${step}-${data.type ?? 'none'}`}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              {step === 1 && (
                <Step1Identity
                  data={{ name: data.name ?? userName, role: data.role, avatar: data.avatar }}
                  onUpdate={updateData}
                />
              )}

              {step === 2 && !data.type && (
                <Step2Format selectedType={data.type} onSelect={handleSelectFormat} />
              )}

              {step === 2 && data.type === 'text' && (
                <Step2Written
                  quote={data.quote ?? ''}
                  onUpdate={updateData}
                  onChangeFormat={handleChangeFormat}
                />
              )}

              {step === 2 && data.type === 'video' && (
                <Step2VideoUrl
                  videoUrl={data.videoUrl ?? ''}
                  videoDuration={data.videoDuration}
                  onUpdate={updateData}
                  onChangeFormat={handleChangeFormat}
                />
              )}

              {step === 3 && (
                <Step3Rating rating={data.rating ?? null} onChange={(rating) => updateData({ rating })} />
              )}

              {step === 4 && (
                <Step4Review
                  data={data}
                  isSubmitting={isSubmitting}
                  onConfirm={handleSubmit}
                  error={error}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-8">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
              step === 1 ? 'opacity-0 pointer-events-none' : ''
            }`}
            style={{
              backgroundColor: 'var(--event-card-bg)',
              border: '1.5px solid var(--card-border)',
              color: 'var(--card-text-muted)',
            }}
          >
            <ChevronLeft size={20} />
            Précédent
          </button>

          {step < 4 && (
            <button
              type="button"
              onClick={handleNext}
              disabled={!isStepValid()}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: isStepValid() ? 'var(--ds-primary)' : 'var(--card-border)',
                color: isStepValid() ? 'var(--ds-primary-content)' : 'var(--card-text-muted)',
                boxShadow: isStepValid() ? 'var(--card-shadow-xl)' : 'none',
              }}
            >
              Suivant
              <ChevronRight size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
