import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { MessageSquare, X } from 'lucide-react'
import { toast } from 'sonner'

import { AuthRequiredAction } from '@features/auth'
import TurnstileField from '@shared/ui/turnstile/TurnstileField'

import type { CommentTargetType, CommentsSectionVariant } from '../model/types'

const COMMENTS_API_BASE = '/bff'

type ReplyComposerProps = {
  parentId: string
  targetType: CommentTargetType
  targetRef: string
  variant: CommentsSectionVariant
  redirectTo: string
  captchaEnabled: boolean
  turnstileSiteKey?: string
  onSubmitted: () => Promise<void> | void
}

function getActionClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') {
    return 'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-base-100/15 focus:outline-none focus:ring-2 focus:ring-offset-2'
  }

  return 'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-base-content/60 transition-colors hover:bg-base-200 hover:text-base-content focus:outline-none focus:ring-2 focus:ring-primary/30'
}

function getActionStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { color: 'var(--card-text-muted)' }
}

function getPanelClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'mt-3 border-l-2 py-1 pl-4'
  return 'mt-3 border-l-2 border-base-300 py-1 pl-4'
}

function getPanelStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { borderColor: 'var(--card-border)' }
}

function getMessageClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'mt-2 rounded-xl border px-3 py-2 text-xs'
  return 'mt-2 rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-xs text-base-content/80'
}

function getMessageStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { borderColor: 'var(--card-border)', color: 'var(--card-text-muted)' }
}

function getSubmitButtonClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'btn btn-sm'
  return 'btn btn-primary btn-sm'
}

function getSubmitButtonStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { backgroundColor: 'var(--event-join-btn-bg)', color: 'var(--event-join-btn-text)' }
}

export default function ReplyComposer({
  parentId,
  targetType,
  targetRef,
  variant,
  redirectTo,
  captchaEnabled,
  turnstileSiteKey,
  onSubmitted,
}: ReplyComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [content, setContent] = useState('')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [captchaResetSignal, setCaptchaResetSignal] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    window.setTimeout(() => textareaRef.current?.focus(), 80)
  }, [isOpen])

  useEffect(() => {
    if (!captchaEnabled) setCaptchaToken(null)
  }, [captchaEnabled])

  const submitReply = useCallback(async () => {
    if (submitting) return

    const trimmed = content.trim()
    if (trimmed.length < 3) {
      setMessage('Ta réponse doit contenir au moins 3 caractères.')
      return
    }

    if (captchaEnabled && !captchaToken) {
      const msg = 'Valide le captcha avant d’envoyer ta réponse.'
      setMessage(msg)
      toast.error(msg)
      return
    }

    setSubmitting(true)
    setMessage(null)
    let shouldResetSubmitting = true

    try {
      const res = await fetch(`${COMMENTS_API_BASE}/comments`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          targetType,
          targetRef,
          parentId,
          content: trimmed,
          captchaToken: captchaEnabled ? captchaToken || undefined : undefined,
        }),
      })
      const body = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string }

      if (res.status === 401) {
        setMessage('Tu dois être connecté(e) pour répondre.')
        return
      }

      if (res.status === 429) {
        setMessage('Tu as atteint la limite (5 commentaires/min). Réessaie dans une minute.')
        return
      }

      if (res.status === 403) {
        const msg = 'Captcha invalide ou expiré. Revalide le captcha puis réessaie.'
        setCaptchaResetSignal(value => value + 1)
        setMessage(msg)
        toast.error(msg)
        return
      }

      if (res.status === 400 && body.error?.includes('captchaToken')) {
        const msg = 'Captcha requis. Merci de valider Turnstile avant envoi.'
        setCaptchaResetSignal(value => value + 1)
        setMessage(msg)
        toast.error(msg)
        return
      }

      if (!res.ok || !body.success) {
        setMessage(body.error ?? 'Impossible d’envoyer ta réponse.')
        return
      }

      setContent('')
      setCaptchaToken(null)
      setCaptchaResetSignal(value => value + 1)
      setIsOpen(false)
      setMessage(null)
      setSubmitting(false)
      shouldResetSubmitting = false
      void onSubmitted()
    } catch {
      setMessage('Erreur réseau pendant l’envoi de la réponse.')
    } finally {
      if (shouldResetSubmitting) setSubmitting(false)
    }
  }, [captchaEnabled, captchaToken, content, onSubmitted, parentId, submitting, targetRef, targetType])

  return (
    <div className="mt-3">
      {!isOpen && (
        <AuthRequiredAction
          reason="comment_reply"
          onUnauthenticated="modal"
          redirectTo={redirectTo}
          onAllowed={() => {
            setMessage(null)
            setIsOpen(true)
          }}
        >
          {({ isPending, onClick }) => (
            <button
              type="button"
              disabled={isPending}
              className={getActionClassName(variant)}
              style={getActionStyle(variant)}
              onClick={event => void onClick(event)}
            >
              <MessageSquare size={16} strokeWidth={2.4} aria-hidden="true" />
              Répondre
            </button>
          )}
        </AuthRequiredAction>
      )}

      {isOpen && (
        <div className={getPanelClassName(variant)} style={getPanelStyle(variant)}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label className="text-sm font-medium text-base-content/70" htmlFor={`reply-${parentId}`}>Répondre à ce commentaire</label>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => {
                setIsOpen(false)
                setContent('')
                setCaptchaToken(null)
              }}
              aria-label="Annuler la réponse"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>

          <textarea
            id={`reply-${parentId}`}
            ref={textareaRef}
            value={content}
            onChange={event => setContent(event.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Réponds avec douceur et précision 💛"
            className="textarea textarea-bordered min-h-24 w-full rounded-2xl bg-base-100/70"
          />

          {captchaEnabled && (
            <TurnstileField
              className="mt-3"
              siteKey={turnstileSiteKey}
              onTokenChange={setCaptchaToken}
              resetSignal={captchaResetSignal}
            />
          )}

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setIsOpen(false)
                setContent('')
                setCaptchaToken(null)
              }}
            >
              Annuler
            </button>
            <AuthRequiredAction
              reason="comment_reply"
              onUnauthenticated="modal"
              redirectTo={redirectTo}
              onAllowed={submitReply}
            >
              {({ isPending, onClick }) => (
                <button
                  type="button"
                  className={getSubmitButtonClassName(variant)}
                  style={getSubmitButtonStyle(variant)}
                  disabled={isPending || submitting || content.trim().length < 3}
                  onClick={event => void onClick(event)}
                >
                  {isPending || submitting ? 'Envoi…' : 'Envoyer la réponse'}
                </button>
              )}
            </AuthRequiredAction>
          </div>
        </div>
      )}

      {message && (
        <p className={getMessageClassName(variant)} style={getMessageStyle(variant)}>
          {message}
        </p>
      )}
    </div>
  )
}
