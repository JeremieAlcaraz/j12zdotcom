import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import { usePublicCaptchaConfig } from '@shared/captcha/usePublicCaptchaConfig'

import type { CommentReactionEmoji } from '../model/reactions'
import type { CommentReactionSummary, CommentsApiResponse, CommentTargetType, CommentsSectionVariant, PublicComment } from '../model/types'
import CommentCard from './CommentCard'
import CommentComposer from './CommentComposer'
import CommentNote from './CommentNote'
import './comments-wall.css'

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

const PAGE_SIZE = 5

function countMessages(comments: PublicComment[]) {
  return comments.reduce((total, comment) => total + 1 + (comment.replies?.length ?? 0), 0)
}

function applyReactionToggle(
  reactions: CommentReactionSummary[] | undefined,
  emoji: CommentReactionEmoji
): CommentReactionSummary[] {
  const current = reactions ?? []
  const existing = current.find(reaction => reaction.emoji === emoji)

  if (!existing) {
    return [...current, { emoji, count: 1, viewerReacted: true }]
  }

  const nextCount = existing.viewerReacted ? existing.count - 1 : existing.count + 1
  const updated = current
    .map(reaction => reaction.emoji === emoji
      ? { ...reaction, count: nextCount, viewerReacted: !reaction.viewerReacted }
      : reaction)
    .filter(reaction => reaction.count > 0)

  return updated
}

function findCommentReactions(
  comments: PublicComment[],
  commentId: string
): CommentReactionSummary[] | undefined {
  for (const comment of comments) {
    if (comment.id === commentId) return comment.reactions ?? []

    if (comment.replies?.length) {
      const reactions = findCommentReactions(comment.replies, commentId)
      if (reactions) return reactions
    }
  }

  return undefined
}

function replaceCommentReactions(
  comments: PublicComment[],
  commentId: string,
  reactions: CommentReactionSummary[]
): PublicComment[] {
  return comments.map(comment => {
    if (comment.id === commentId) return { ...comment, reactions }

    if (comment.replies?.length) {
      return {
        ...comment,
        replies: replaceCommentReactions(comment.replies, commentId, reactions),
      }
    }

    return comment
  })
}

function optimisticallyToggleCommentReaction(
  comments: PublicComment[],
  commentId: string,
  emoji: CommentReactionEmoji
): PublicComment[] {
  return comments.map(comment => {
    if (comment.id === commentId) {
      return { ...comment, reactions: applyReactionToggle(comment.reactions, emoji) }
    }

    if (comment.replies?.length) {
      return {
        ...comment,
        replies: optimisticallyToggleCommentReaction(comment.replies, commentId, emoji),
      }
    }

    return comment
  })
}

export type CommentsSectionProps = {
  targetType: CommentTargetType
  targetRef: string
  variant: CommentsSectionVariant
  emptyMessage: string
  placeholder: string
  showCharacterCount?: boolean
}

export default function CommentsSection({
  targetType,
  targetRef,
  variant,
  emptyMessage,
  placeholder,
  showCharacterCount = false,
}: CommentsSectionProps) {
  const draftStorageKey = useMemo(() => `${DRAFT_STORAGE_PREFIX}${targetRef}`, [targetRef])
  const returnFocusKey = useMemo(() => `${RETURN_FOCUS_PREFIX}${targetRef}`, [targetRef])
  const redirectTo = useMemo(() => {
    if (typeof window === 'undefined') return '/'
    return `${window.location.pathname}${window.location.search}`
  }, [])

  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const reactionMutationSeqRef = useRef<Map<string, number>>(new Map())

  const [comments, setComments] = useState<PublicComment[]>([])
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [captchaResetSignal, setCaptchaResetSignal] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const [replySubmitMessage, setReplySubmitMessage] = useState<string | null>(null)

  const captchaConfig = usePublicCaptchaConfig()
  const turnstileSiteKey = captchaConfig.enabled ? captchaConfig.siteKey : undefined

  const fetchComments = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const url = `${COMMENTS_API_BASE}/comments?targetType=${targetType}&targetRef=${encodeURIComponent(targetRef)}`
      const res = await fetch(url, { credentials: 'include' })
      const body = (await res.json().catch(() => ({}))) as CommentsApiResponse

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
  }, [targetRef, targetType])

  const toggleReaction = useCallback(async (commentId: string, emoji: CommentReactionEmoji) => {
    const nextMutationSeq = (reactionMutationSeqRef.current.get(commentId) ?? 0) + 1
    reactionMutationSeqRef.current.set(commentId, nextMutationSeq)

    let previousReactions: CommentReactionSummary[] | undefined
    setComments(current => {
      previousReactions = findCommentReactions(current, commentId)?.map(reaction => ({ ...reaction }))
      return optimisticallyToggleCommentReaction(current, commentId, emoji)
    })

    const isLatestMutation = () => reactionMutationSeqRef.current.get(commentId) === nextMutationSeq
    const clearLatestMutation = () => {
      if (isLatestMutation()) reactionMutationSeqRef.current.delete(commentId)
    }
    const rollbackLatestMutation = () => {
      if (!isLatestMutation() || !previousReactions) return
      setComments(current => replaceCommentReactions(current, commentId, previousReactions ?? []))
    }

    try {
      const res = await fetch(`${COMMENTS_API_BASE}/comments/${encodeURIComponent(commentId)}/reactions`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ emoji }),
      })
      const body = (await res.json().catch(() => ({}))) as {
        success?: boolean
        data?: { reactions?: CommentReactionSummary[] }
        error?: string
      }

      if (!res.ok || !body.success) {
        rollbackLatestMutation()
        toast.error(body.error ?? 'Impossible de mettre à jour la réaction.')
        return
      }

      if (body.data?.reactions && isLatestMutation()) {
        setComments(current => replaceCommentReactions(current, commentId, body.data?.reactions ?? []))
      }
    } catch {
      rollbackLatestMutation()
      toast.error('Erreur réseau pendant la réaction.')
    } finally {
      clearLatestMutation()
    }
  }, [])

  const refreshAfterReply = useCallback(async () => {
    setReplySubmitMessage('Réponse envoyée ✅ Elle est en attente de modération.')
    await fetchComments()
  }, [fetchComments])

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
    setReplySubmitMessage(null)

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
      setSubmitMessage(variant === 'event'
        ? 'Merci\u00a0! Ton message apparaîtra après relecture.'
        : 'Commentaire envoyé ✅ Il est en attente de modération.')
      if (typeof window !== 'undefined') window.sessionStorage.removeItem(draftStorageKey)
      await fetchComments()
    } catch {
      setSubmitMessage('Erreur réseau pendant l’envoi du commentaire.')
    } finally {
      setSubmitting(false)
    }
  }, [captchaConfig.enabled, captchaToken, content, draftStorageKey, fetchComments, submitting, targetRef, targetType, variant])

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

  const composer = (
    <CommentComposer
      variant={variant}
      textareaRef={textareaRef}
      content={content}
      setContent={setContent}
      captchaEnabled={captchaConfig.enabled}
      turnstileSiteKey={turnstileSiteKey}
      setCaptchaToken={setCaptchaToken}
      captchaResetSignal={captchaResetSignal}
      submitting={submitting}
      submitMessage={submitMessage}
      redirectTo={redirectTo}
      returnFocusKey={returnFocusKey}
      onSubmit={submitComment}
      placeholder={placeholder}
      showCharacterCount={showCharacterCount}
    />
  )

  if (variant === 'event') {
    const messageCount = countMessages(comments)
    // Un rechargement garde les notes en place : l'accusé d'envoi d'une réponse vit dans sa note.
    const status = comments.length > 0
      ? null
      : loading ? 'Chargement des commentaires…' : error ?? emptyMessage

    return (
      <section id="comments-section" className="comments-wall">
        <div className="comments-wall__head">
          <h2>Commentaires</h2>
          {messageCount > 0 && (
            <p>{messageCount > 1 ? `${messageCount} messages, les plus récents d’abord` : '1 message'}</p>
          )}
        </div>

        <ul className="comments-wall__notes">
          <li>{composer}</li>
          {status && <li className="comment-note"><p>{status}</p></li>}
          {comments.slice(0, displayCount).map((comment, index) => (
            <CommentNote
              key={comment.id}
              comment={comment}
              index={index}
              onReact={toggleReaction}
              targetType={targetType}
              targetRef={targetRef}
              redirectTo={redirectTo}
              captchaEnabled={captchaConfig.enabled}
              turnstileSiteKey={turnstileSiteKey}
              onReplySubmitted={fetchComments}
            />
          ))}
        </ul>

        {displayCount < comments.length && (
          <button
            type="button"
            className="comments-wall__more soft-button soft-button--outline"
            onClick={() => setDisplayCount(count => count + PAGE_SIZE + 1)}
          >
            Voir plus de messages ({comments.length - displayCount})
          </button>
        )}
      </section>
    )
  }

  return (
    <section id="comments-section" className="mx-auto mt-12 max-w-3xl rounded-3xl border border-base-300 bg-base-100/90 p-6 shadow-sm md:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Commentaires ({comments.length})</h2>
      </div>

      {replySubmitMessage && (
        <p className="mb-4 rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success-content">
          {replySubmitMessage}
        </p>
      )}

      <div className="mb-6 space-y-4">
        {loading && <p className="text-sm text-base-content/60">Chargement des commentaires…</p>}

        {!loading && error && (
          <p className="rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning-content">
            {error}
          </p>
        )}

        {!loading && !error && comments.length === 0 && (
          <p className="rounded-xl border border-base-300 bg-base-200/40 px-3 py-3 text-sm text-base-content/70">
            {emptyMessage}
          </p>
        )}

        {!loading && !error && comments.length > 0 && (
          <ul className="space-y-3">
            {comments.slice(0, displayCount).map(comment => (
              <CommentCard
                key={comment.id}
                comment={comment}
                formatDate={formatDate}
                onReact={toggleReaction}
                targetType={targetType}
                targetRef={targetRef}
                redirectTo={redirectTo}
                captchaEnabled={captchaConfig.enabled}
                turnstileSiteKey={turnstileSiteKey}
                onReplySubmitted={refreshAfterReply}
              />
            ))}
          </ul>
        )}

        {displayCount < comments.length && (
          <button
            type="button"
            onClick={() => setDisplayCount(d => d + PAGE_SIZE)}
            className="btn btn-outline btn-sm mt-2"
          >
            Voir plus ({comments.length - displayCount})
          </button>
        )}
      </div>

      {composer}
    </section>
  )
}
