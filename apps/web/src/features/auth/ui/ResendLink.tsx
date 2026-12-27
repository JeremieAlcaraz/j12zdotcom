import { useEffect, useState } from 'react'

const WAIT_SECONDS = 30

/** Retour au formulaire, après un petit délai pour éviter les envois en rafale. */
export default function ResendLink() {
  const [remaining, setRemaining] = useState(WAIT_SECONDS)

  useEffect(() => {
    if (remaining === 0) return
    const timer = window.setTimeout(() => setRemaining(remaining - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [remaining])

  return remaining > 0
    ? <span className="password-form__hint">Renvoyer le lien dans {remaining} s</span>
    : <a className="soft-link" href="/auth/forgot-password">Renvoyer le lien</a>
}
