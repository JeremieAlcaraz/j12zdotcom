import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { AuthRequiredAction } from '@features/auth'
import { usePublicCaptchaConfig } from '@shared/captcha/usePublicCaptchaConfig'
import TurnstileField from '@shared/ui/turnstile/TurnstileField'

type EventComment = {
  id: string
  authorName: string | null
  authorAvatar: string | null
  content: string
  createdAt: string
}

type CommentsResponse = {
  success?: boolean
  data?: EventComment[]
  error?: string
}

const COMMENTS_API_BASE = '/bff'
const DRAFT_STORAGE_PREFIX = 'comments:draft:'
const RETURN_FOCUS_PREFIX = 'comments:return-focus:'

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export default function EventCommentsSection({ eventSlug }: { eventSlug: string }) {
  const targetRef = useMemo(() => `events/${eventSlug}`, [eventSlug])
  const draftStorageKey = useMemo(() => `${DRAFT_STORAGE_PREFIX}${targetRef}`, [targetRef])
  const returnFocusKey = useMemo(() => `${RETURN_FOCUS_PREFIX}${targetRef}`, [targetRef])
  const redirectTo = useMemo(() => {
    if (typeof window === 'undefined') return '/'
    return `${window.location.pathname}${window.location.search}`
  }, [])

  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const [comments, setComments] = useState<EventComment[]>([])
  const [displayCount, setDisplayCount] = useState(5)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [content, setContent] = useState('')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [captchaResetSignal, setCaptchaResetSignal] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)

  const captchaConfig = usePublicCaptchaConfig()
  const turnstileSiteKey = captchaConfig.enabled ? captchaConfig.siteKey : undefined

  const fetchComments = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch(
        `${COMMENTS_API_BASE}/comments?targetType=event&targetRef=${encodeURIComponent(targetRef)}`,
        { credentials: 'include' }
      )
      const body = (await res.json().catch(() => ({}))) as CommentsResponse

      if (!res.ok || !body.success) {
        setComments([])
        setError(body.error ?? 'Impossible de charger les commentaires pour le moment.')
        return
      }

      setComments(body.data ?? [])
    } catch {
      setComments([])
      setError('Erreur réseau lors du chargement des commentaires.')
    } finally {
      setLoading(false)
    }
  }, [targetRef])

  const submitComment = useCallback(async () => {
    if (submitting) return

    const trimmed = content.trim()
    if (trimmed.length < 3) {
      setSubmitMessage('Ton commentaire doit contenir au moins 3 caractères.')
      return
    }

    if (captchaConfig.enabled && !captchaToken) {
      const msg = 'Valide le captcha avant d’envoyer ton commentaire.'
      setSubmitMessage(msg)
      toast.error(msg)
      return
    }

    setSubmitting(true)
    setSubmitMessage(null)

    try {
      const res = await fetch(`${COMMENTS_API_BASE}/comments`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          targetType: 'event',
          targetRef,
          content: trimmed,
          captchaToken: captchaConfig.enabled ? captchaToken || undefined : undefined,
        }),
      })

      const body = (await res.json().catch(() => ({}))) as {
        success?: boolean
        error?: string
      }

      if (res.status === 401) {
        setSubmitMessage('Tu dois être connecté(e) pour commenter.')
        return
      }

      if (res.status === 429) {
        setSubmitMessage('Tu as atteint la limite (5 commentaires/min). Réessaie dans une minute.')
        return
      }

      if (res.status === 403) {
        const msg = 'Captcha invalide ou expiré. Revalide le captcha puis réessaie.'
        setCaptchaResetSignal(value => value + 1)
        setSubmitMessage(msg)
        toast.error(msg)
        return
      }

      if (res.status === 400 && body.error?.includes('captchaToken')) {
        const msg = 'Captcha requis. Merci de valider Turnstile avant envoi.'
        setCaptchaResetSignal(value => value + 1)
        setSubmitMessage(msg)
        toast.error(msg)
        return
      }

      if (!res.ok || !body.success) {
        setSubmitMessage(body.error ?? 'Impossible d’envoyer ton commentaire.')
        return
      }

      setContent('')
      setCaptchaToken(null)
      setCaptchaResetSignal(value => value + 1)
      setSubmitMessage('Commentaire envoyé ✅ Il est en attente de modération.')
      if (typeof window !== 'undefined') window.sessionStorage.removeItem(draftStorageKey)
      await fetchComments()
    } catch {
      setSubmitMessage('Erreur réseau pendant l’envoi du commentaire.')
    } finally {
      setSubmitting(false)
    }
  }, [captchaConfig.enabled, captchaToken, content, draftStorageKey, fetchComments, submitting, targetRef])

  useEffect(() => {
    void fetchComments()
  }, [fetchComments])

  useEffect(() => {
    if (!captchaConfig.enabled) {
      setCaptchaToken(null)
    }
  }, [captchaConfig.enabled])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const stored = window.sessionStorage.getItem(draftStorageKey)
    if (stored) setContent(stored)

    const shouldFocus =
      window.location.hash === '#comments-section' ||
      window.sessionStorage.getItem(returnFocusKey) === '1'

    if (shouldFocus) {
      window.sessionStorage.removeItem(returnFocusKey)
      window.setTimeout(() => {
        document.getElementById('comments-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        textareaRef.current?.focus()
      }, 120)
    }
  }, [draftStorageKey, returnFocusKey])

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (content.trim()) {
      window.sessionStorage.setItem(draftStorageKey, content)
    } else {
      window.sessionStorage.removeItem(draftStorageKey)
    }
  }, [content, draftStorageKey])

  return (
    <section
      id="comments-section"
      className="rounded-[32px] p-8 soft-shadow"
      style={{
        backgroundColor: 'var(--event-card-bg)',
        borderColor: 'var(--card-border)',
        boxShadow: 'var(--event-card-glow)',
      }}
    >
      <h2 className="text-2xl font-bold mb-6 font-display">Commentaires ({comments.length})</h2>

      <div className="space-y-4">
        {loading && <p style={{ color: 'var(--card-text-muted)' }}>Chargement des commentaires…</p>}

        {!loading && error && (
          <p
            className="rounded-xl border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--card-border)', color: 'var(--card-text-muted)' }}
          >
            {error}
          </p>
        )}

        {!loading && !error && comments.length === 0 && (
          <p className="text-base" style={{ color: 'var(--card-text-muted)' }}>
            Pas encore de commentaires approuvés. Soyez le premier à dire bonjour !
          </p>
        )}

        {!loading && !error && comments.length > 0 && (
          <ul className="space-y-3">
            {comments.slice(0, displayCount).map(comment => (
              <li key={comment.id} className="rounded-2xl border p-4" style={{ borderColor: 'var(--card-border)' }}>
                <div className="mb-3 flex items-center gap-3">
                  <img
                    src={comment.authorAvatar ?? '/cat-public-avatar.jpeg'}
                    alt={comment.authorName ?? 'Anonyme'}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span className="text-sm font-medium">{comment.authorName ?? 'Anonyme'}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{comment.content}</p>
                <p className="mt-2 text-xs" style={{ color: 'var(--card-text-muted)' }}>
                  Publié le {formatDate(comment.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}

        {displayCount < comments.length && (
          <button
            type="button"
            onClick={() => setDisplayCount(d => d + 5)}
            className="btn btn-outline btn-sm mt-2"
            style={{ borderColor: 'var(--card-border)', color: 'var(--card-text)' }}
          >
            Voir plus ({comments.length - displayCount})
          </button>
        )}
      </div>

      <div className="mt-6 rounded-2xl border p-4" style={{ borderColor: 'var(--card-border)' }}>
        <label className="mb-2 block text-sm font-medium">Ajouter un commentaire</label>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={event => setContent(event.target.value)}
          rows={4}
          maxLength={2000}
          placeholder="Partage ton retour sur l'événement"
          className="textarea textarea-bordered min-h-28 w-full"
        />

        {captchaConfig.enabled && (
          <TurnstileField
            className="mt-3"
            siteKey={turnstileSiteKey}
            onTokenChange={setCaptchaToken}
            resetSignal={captchaResetSignal}
          />
        )}

        <div className="mt-3 flex items-center justify-end">
          <AuthRequiredAction
            reason="comment_create"
            onUnauthenticated="modal"
            redirectTo={redirectTo}
            onBlocked={() => {
              if (typeof window !== 'undefined') {
                window.sessionStorage.setItem(returnFocusKey, '1')
              }
            }}
            onAllowed={submitComment}
          >
            {({ isPending, onClick }) => (
              <button
                type="button"
                onClick={() => void onClick()}
                disabled={isPending || submitting || content.trim().length < 3}
                className="btn"
                style={{ backgroundColor: 'var(--event-join-btn-bg)', color: 'var(--event-join-btn-text)' }}
              >
                {isPending || submitting ? 'Envoi…' : 'Envoyer'}
              </button>
            )}
          </AuthRequiredAction>
        </div>

        {submitMessage && (
          <p
            className="mt-3 rounded-xl border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--card-border)', color: 'var(--card-text-muted)' }}
          >
            {submitMessage}
          </p>
        )}
      </div>
    </section>
  )
}
