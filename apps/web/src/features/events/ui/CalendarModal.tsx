import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Calendar as CalendarIcon, X } from 'lucide-react'
import { toast } from 'sonner'
import { buildGoogleCalendarIntentUrl, buildGoogleCalendarUrl, buildIcsContent } from '../lib/calendar'

interface CalendarModalProps {
  isOpen: boolean
  onClose: () => void
  event: {
    id: string
    title: string
    eventDate: string
    eventEndDate?: string
    location?: string
    excerpt?: string
  }
}

export default function CalendarModal({ isOpen, onClose, event }: CalendarModalProps) {
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const pageUrl = useMemo(() => {
    if (typeof window !== 'undefined') return window.location.href
    return `https://jeremie.test/events/${event.id}`
  }, [event.id])

  if (!isOpen) return null

  const showSuccess = (message: string) => {
    setFeedback({ type: 'success', message })
    toast.success(message)
  }

  const showError = (message: string) => {
    setFeedback({ type: 'error', message })
    toast.error(message)
  }

  const handleGoogleCalendar = () => {
    if (typeof window === 'undefined') {
      showError('Navigation indisponible')
      return
    }

    const isAndroid = /Android/i.test(window.navigator.userAgent)
    const url = isAndroid
      ? buildGoogleCalendarIntentUrl(event, pageUrl)
      : buildGoogleCalendarUrl(event, pageUrl)

    if (!url) {
      showError("Impossible de générer le lien Google Calendar")
      return
    }

    if (isAndroid) {
      // Chrome resolves this into the Google Calendar app, or follows the
      // browser fallback URL when the app is unavailable.
      window.location.assign(url)
    } else {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
    showSuccess(isAndroid ? 'Ouverture de Google Calendar…' : 'Google Calendar ouvert')
  }

  const handleAppleIcal = () => {
    const ics = buildIcsContent(event, pageUrl)
    if (!ics) {
      showError('Impossible de générer le fichier iCal')
      return
    }

    if (typeof document === 'undefined') {
      showError('Téléchargement indisponible')
      return
    }

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${event.id}.ics`
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    showSuccess('Fichier iCal téléchargé')
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-[440px] overflow-hidden rounded-[32px] bg-white p-8 soft-shadow"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-6 top-6 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
            <CalendarIcon className="h-8 w-8" />
          </div>

          <h2 className="mb-3 text-2xl font-bold text-gray-900 font-display">Ajouter au calendrier</h2>
          <p className="mb-8 text-gray-500 leading-relaxed">
            Ajoute cet événement en un clic dans ton calendrier pour ne pas l&apos;oublier.
          </p>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleGoogleCalendar}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#eef2ff] px-6 py-4 font-semibold text-[#4f46e5] transition-colors hover:bg-[#e0e7ff]"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
              </svg>
              Google Calendar
            </button>

            <button
              type="button"
              onClick={handleAppleIcal}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gray-100 px-6 py-4 font-semibold text-gray-700 transition-colors hover:bg-gray-200"
            >
              <CalendarIcon className="h-5 w-5" />
              Fichier calendrier (.ics)
            </button>
          </div>

          {feedback && (
            <p
              className={`mt-4 text-center text-sm font-medium ${feedback.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}
              role="status"
            >
              {feedback.message}
            </p>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
