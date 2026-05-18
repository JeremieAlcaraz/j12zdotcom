import { useEffect, useMemo, useState } from 'react'

type PublicCaptchaConfigResponse = {
  success?: boolean
  data?: {
    captchaEnabled?: boolean
    turnstileSiteKey?: string
  }
}

type PublicCaptchaConfig = {
  enabled: boolean
  siteKey?: string
}

const DISABLED_CONFIG: PublicCaptchaConfig = { enabled: false }

export function usePublicCaptchaConfig(): PublicCaptchaConfig {
  const [config, setConfig] = useState<PublicCaptchaConfig>(DISABLED_CONFIG)

  useEffect(() => {
    let cancelled = false

    async function loadPublicConfig() {
      try {
        const res = await fetch('/api/public/config', {
          credentials: 'include',
          headers: { accept: 'application/json' },
        })

        const body = (await res.json().catch(() => ({}))) as PublicCaptchaConfigResponse
        const siteKey = typeof body.data?.turnstileSiteKey === 'string' ? body.data.turnstileSiteKey.trim() : ''
        const enabled = Boolean(body.data?.captchaEnabled) && Boolean(siteKey)

        if (!cancelled) {
          setConfig(enabled ? { enabled: true, siteKey } : DISABLED_CONFIG)
        }
      } catch {
        if (!cancelled) {
          setConfig(DISABLED_CONFIG)
        }
      }
    }

    void loadPublicConfig()

    return () => {
      cancelled = true
    }
  }, [])

  return useMemo(() => config, [config])
}
