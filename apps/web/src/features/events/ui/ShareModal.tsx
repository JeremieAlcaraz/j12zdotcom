import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { X, Link2, Mail } from 'lucide-react'
import { toast } from 'sonner'

type ShareAction = 'copy' | 'facebook' | 'linkedin' | 'email'

interface ShareModalProps {
  isOpen: boolean
  onClose: () => void
  event: {
    id: string
    title: string
    eventDate: string
    image: string
  }
}

async function copyTextToClipboard(value: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value)
    return
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.setAttribute('readonly', 'true')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const legacyDocument = document as unknown as { execCommand: (command: string) => boolean }
    legacyDocument.execCommand('copy')
    document.body.removeChild(textarea)
    return
  }

  throw new Error('Clipboard indisponible')
}

function buildShareUrl(eventId: string) {
  if (typeof window !== 'undefined') return window.location.href
  return `https://jeremie.test/events/${eventId}`
}

export default function ShareModal({ isOpen, onClose, event }: ShareModalProps) {
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const shareUrl = useMemo(() => buildShareUrl(event.id), [event.id])
  const shareTitle = event.title

  if (!isOpen) return null

  const shareOptions: Array<{ name: string; action: ShareAction; icon: React.ComponentType<{ className?: string }>; color: string }> = [
    { name: 'Copier le lien', action: 'copy', icon: Link2, color: 'text-gray-700' },
    { name: 'Facebook', action: 'facebook', icon: Link2, color: 'text-blue-600' },
    { name: 'LinkedIn', action: 'linkedin', icon: Link2, color: 'text-blue-700' },
    { name: 'Email', action: 'email', icon: Mail, color: 'text-gray-600' },
  ]

  const showSuccess = (message: string) => {
    setFeedback({ type: 'success', message })
    toast.success(message)
  }

  const showError = (message: string) => {
    setFeedback({ type: 'error', message })
    toast.error(message)
  }

  const openPopup = (url: string) => {
    if (typeof window === 'undefined') return
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleShare = async (action: ShareAction) => {
    const encodedUrl = encodeURIComponent(shareUrl)
    const encodedTitle = encodeURIComponent(shareTitle)

    try {
      switch (action) {
        case 'copy': {
          await copyTextToClipboard(shareUrl)
          showSuccess('Lien copié ✨')
          break
        }
        case 'facebook': {
          openPopup(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`)
          showSuccess('Ouverture de Facebook')
          break
        }
        case 'linkedin': {
          openPopup(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`)
          showSuccess('Ouverture de LinkedIn')
          break
        }
        case 'email': {
          if (typeof window !== 'undefined') {
            window.location.href = `mailto:?subject=${encodedTitle}&body=${encodedUrl}`
            showSuccess('Client email ouvert')
          }
          break
        }
        default:
          break
      }
    } catch {
      showError('Impossible de partager pour le moment')
    }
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
          className="relative w-full max-w-md overflow-hidden rounded-[32px] bg-white p-8 soft-shadow"
        >
          <button
            onClick={onClose}
            className="absolute right-6 top-6 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            type="button"
          >
            <X className="h-5 w-5" />
          </button>

          <h2 className="mb-8 text-center text-xl font-semibold text-gray-900">Partager</h2>

          <div className="grid grid-cols-2 gap-4 px-2">
            {shareOptions.map(option => (
              <button
                key={option.name}
                type="button"
                onClick={() => void handleShare(option.action)}
                className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white p-3 transition-all hover:border-gray-300 hover:bg-gray-50"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white">
                  <option.icon className={`h-5 w-5 ${option.color}`} />
                </div>
                <span className="text-xs font-medium text-gray-600">{option.name}</span>
              </button>
            ))}
          </div>

          <p className="mt-6 truncate rounded-xl border border-gray-100 bg-gray-50 px-3 py-2 text-center text-xs text-gray-500">
            {shareUrl}
          </p>

          {feedback && (
            <p
              className={`mt-3 text-center text-sm font-medium ${feedback.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}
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
