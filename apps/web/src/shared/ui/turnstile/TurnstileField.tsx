import { useEffect, useMemo, useRef, useState } from 'react'

type TurnstileProps = {
  siteKey?: string
  onTokenChange: (token: string | null) => void
  resetSignal?: number
  className?: string
}

type TurnstileRenderOptions = {
  sitekey: string
  callback?: (token: string) => void
  'expired-callback'?: () => void
  'error-callback'?: () => void
  theme?: 'light' | 'dark' | 'auto'
  size?: 'normal' | 'compact'
}

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string
  reset: (widgetId?: string) => void
  remove?: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_ID = 'cf-turnstile-script'
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

function ensureTurnstileScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.turnstile) return Promise.resolve()

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Turnstile script load failed')), {
        once: true,
      })
      return
    }

    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Turnstile script load failed'))
    document.head.appendChild(script)
  })
}

export default function TurnstileField({
  siteKey,
  onTokenChange,
  resetSignal = 0,
  className,
}: TurnstileProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)

  const [loadError, setLoadError] = useState<string | null>(null)

  const enabled = Boolean(siteKey)

  useEffect(() => {
    if (!enabled || !siteKey) {
      onTokenChange(null)
      return
    }

    let cancelled = false

    void ensureTurnstileScript()
      .then(() => {
        if (cancelled || !window.turnstile || !containerRef.current) return
        if (widgetIdRef.current) return

        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          callback: token => {
            onTokenChange(token)
            setLoadError(null)
          },
          'expired-callback': () => {
            onTokenChange(null)
          },
          'error-callback': () => {
            onTokenChange(null)
            setLoadError('Le captcha a rencontré une erreur. Réessaie.')
          },
          theme: 'light',
          size: 'normal',
        })
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Impossible de charger Turnstile pour le moment.')
        }
      })

    return () => {
      cancelled = true
      const widgetId = widgetIdRef.current
      if (widgetId && window.turnstile?.remove) {
        window.turnstile.remove(widgetId)
      }
      widgetIdRef.current = null
    }
  }, [enabled, onTokenChange, siteKey])

  useEffect(() => {
    if (!enabled) return
    const widgetId = widgetIdRef.current
    if (!widgetId || !window.turnstile) return

    window.turnstile.reset(widgetId)
    onTokenChange(null)
  }, [enabled, onTokenChange, resetSignal])

  const hint = useMemo(() => {
    if (!enabled) {
      return 'Captcha non configuré côté web (PUBLIC_TURNSTILE_SITE_KEY absent).'
    }

    return 'Validation anti-spam sécurisée par Turnstile.'
  }, [enabled])

  return (
    <div className={className}>
      <div ref={containerRef} />
      <p className="mt-2 text-xs text-base-content/60">{hint}</p>
      {loadError && <p className="mt-1 text-xs text-error">{loadError}</p>}
    </div>
  )
}
