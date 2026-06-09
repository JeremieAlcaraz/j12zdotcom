import type { CSSProperties, RefObject } from 'react'

import { AuthRequiredAction } from '@features/auth'
import TurnstileField from '@shared/ui/turnstile/TurnstileField'

import type { CommentsSectionVariant } from '../model/types'

type CommentComposerProps = {
  variant: CommentsSectionVariant
  textareaRef: RefObject<HTMLTextAreaElement | null>
  content: string
  setContent: (value: string) => void
  captchaEnabled: boolean
  turnstileSiteKey?: string
  setCaptchaToken: (value: string | null) => void
  captchaResetSignal: number
  submitting: boolean
  submitMessage: string | null
  redirectTo: string
  returnFocusKey: string
  onSubmit: () => Promise<void>
  placeholder: string
  showCharacterCount: boolean
}

function getComposerClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'mt-6 rounded-2xl border p-4'
  return 'rounded-2xl border border-base-300 bg-base-200/30 p-4'
}

function getComposerStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { borderColor: 'var(--card-border)' }
}

function getSubmitWrapperClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'mt-3 flex items-center justify-end'
  return 'mt-3 flex justify-end'
}

function getSubmitButtonClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'btn'
  return 'btn btn-primary'
}

function getSubmitButtonStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { backgroundColor: 'var(--event-join-btn-bg)', color: 'var(--event-join-btn-text)' }
}

function getSubmitMessageClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'mt-3 rounded-xl border px-3 py-2 text-sm'
  return 'mt-3 rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-sm text-base-content/80'
}

function getSubmitMessageStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { borderColor: 'var(--card-border)', color: 'var(--card-text-muted)' }
}

export default function CommentComposer({
  variant,
  textareaRef,
  content,
  setContent,
  captchaEnabled,
  turnstileSiteKey,
  setCaptchaToken,
  captchaResetSignal,
  submitting,
  submitMessage,
  redirectTo,
  returnFocusKey,
  onSubmit,
  placeholder,
  showCharacterCount,
}: CommentComposerProps) {
  return (
    <div className={getComposerClassName(variant)} style={getComposerStyle(variant)}>
      <label className="mb-2 block text-sm font-medium">Ajouter un commentaire</label>
      <textarea
        ref={textareaRef}
        value={content}
        onChange={event => setContent(event.target.value)}
        rows={4}
        maxLength={2000}
        placeholder={placeholder}
        className="textarea textarea-bordered min-h-28 w-full"
      />
      {showCharacterCount && (
        <p className="mt-1 text-xs text-base-content/60">{content.trim().length}/2000 caractères</p>
      )}

      {captchaEnabled && (
        <TurnstileField
          className="mt-3"
          siteKey={turnstileSiteKey}
          onTokenChange={setCaptchaToken}
          resetSignal={captchaResetSignal}
        />
      )}

      <div className={getSubmitWrapperClassName(variant)}>
        <AuthRequiredAction
          reason="comment_create"
          onUnauthenticated="modal"
          redirectTo={redirectTo}
          onBlocked={() => {
            if (typeof window !== 'undefined') {
              window.sessionStorage.setItem(returnFocusKey, '1')
            }
          }}
          onAllowed={onSubmit}
        >
          {({ isPending, onClick }) => (
            <button
              type="button"
              onClick={() => void onClick()}
              disabled={isPending || submitting || content.trim().length < 3}
              className={getSubmitButtonClassName(variant)}
              style={getSubmitButtonStyle(variant)}
            >
              {isPending || submitting ? 'Envoi…' : 'Envoyer'}
            </button>
          )}
        </AuthRequiredAction>
      </div>

      {submitMessage && (
        <p className={getSubmitMessageClassName(variant)} style={getSubmitMessageStyle(variant)}>
          {submitMessage}
        </p>
      )}
    </div>
  )
}
