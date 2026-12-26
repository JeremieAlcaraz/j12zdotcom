import { useEffect, useState, type ReactNode } from 'react'

/**
 * Bloque un formulaire du HTML servi tant que React n'est pas prêt.
 * Sans cela, un envoi trop tôt part en GET et met les champs dans l'adresse de la page (#1318).
 */
export function HydratedFieldset({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => setIsReady(true), [])

  return (
    <fieldset disabled={!isReady} style={{ display: 'contents' }}>
      {children}
    </fieldset>
  )
}
