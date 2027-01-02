import { useLayoutEffect, useState } from 'react'

/**
 * La date du jour, sans erreur d'hydratation : ces pages sont statiques, leur HTML date du build.
 * Le premier rendu du navigateur reprend donc `builtAt`, puis la vraie date s'applique avant l'affichage.
 */
export function useNow(builtAt: number): number {
  const [now, setNow] = useState(builtAt)
  useLayoutEffect(() => setNow(Date.now()), [])
  return now
}
