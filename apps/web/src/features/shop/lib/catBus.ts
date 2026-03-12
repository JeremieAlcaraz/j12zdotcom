export type CatMessageDetail = {
  msg: string
  durationMs?: number
}

export const CAT_MESSAGE_EVENT = 'pastel:cat-message'
export const CAT_CLEAR_EVENT = 'pastel:cat-clear'

type PendingMessage = CatMessageDetail & { ts: number }

let pendingMessage: PendingMessage | null = null

export const dispatchCatMessage = (msg: string, durationMs = 0): void => {
  pendingMessage = { msg, durationMs, ts: Date.now() }
  window.dispatchEvent(
    new CustomEvent<CatMessageDetail>(CAT_MESSAGE_EVENT, {
      detail: { msg, durationMs },
    })
  )
}

export const clearCatMessage = (): void => {
  pendingMessage = null
  window.dispatchEvent(new Event(CAT_CLEAR_EVENT))
}

export const subscribeCatMessage = (
  onMessage: (detail: CatMessageDetail) => void,
  onClear: () => void
): (() => void) => {
  if (pendingMessage) {
    const ageMs = Date.now() - pendingMessage.ts
    if (!pendingMessage.durationMs || ageMs < pendingMessage.durationMs) {
      onMessage({
        msg: pendingMessage.msg,
        durationMs: Math.max(0, (pendingMessage.durationMs ?? 0) - ageMs),
      })
    } else {
      pendingMessage = null
    }
  }

  const handleMessage = (event: Event) => {
    const customEvent = event as CustomEvent<CatMessageDetail>
    if (!customEvent.detail?.msg) return
    onMessage(customEvent.detail)
  }

  window.addEventListener(CAT_MESSAGE_EVENT, handleMessage as EventListener)
  window.addEventListener(CAT_CLEAR_EVENT, onClear)

  return () => {
    window.removeEventListener(CAT_MESSAGE_EVENT, handleMessage as EventListener)
    window.removeEventListener(CAT_CLEAR_EVENT, onClear)
  }
}

