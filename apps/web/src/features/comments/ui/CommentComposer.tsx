import type { RefObject } from 'react'

import { AuthRequiredAction } from '@features/auth'
import TurnstileField from '@shared/ui/turnstile/TurnstileField'

import type { CommentsSectionVariant } from '../model/types'

const COMPOSER_ID = 'comment-content'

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
  if (variant === 'event') return 'comment-note comment-note--new'
  return 'rounded-2xl border border-base-300 bg-base-200/30 p-4'
}

function getSubmitWrapperClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'comment-note__submit'
  return 'mt-3 flex justify-end'
}

function getSubmitButtonClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'soft-button soft-button--small'
  return 'btn btn-primary'
}

function getSubmitMessageClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'comment-notice'
  return 'mt-3 rounded-xl border border-base-300 bg-base-100 px-3 py-2 text-sm text-base-content/80'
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
    <div className={getComposerClassName(variant)}>
      <label htmlFor={COMPOSER_ID} className={variant === 'event' ? undefined : 'mb-2 block text-sm font-medium'}>
        {variant === 'event' ? 'À toi\u00a0!' : 'Ajouter un commentaire'}
      </label>
      <textarea
        id={COMPOSER_ID}
        ref={textareaRef}
        value={content}
        onChange={event => setContent(event.target.value)}
        rows={4}
        maxLength={2000}
        placeholder={placeholder}
        className={variant === 'event' ? undefined : 'textarea textarea-bordered min-h-28 w-full'}
      />
      {showCharacterCount && (
        <p className="mt-1 text-xs text-base-content/75">{content.trim().length}/2000 caractères</p>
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
        {variant === 'event' && <small>Je relis chaque message avant de le publier.</small>}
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
            >
              {isPending || submitting ? 'Envoi…' : 'Envoyer'}
            </button>
          )}
        </AuthRequiredAction>
      </div>

      {submitMessage && (
        <p role="status" className={getSubmitMessageClassName(variant)}>
          {submitMessage}
        </p>
      )}
    </div>
  )
}
