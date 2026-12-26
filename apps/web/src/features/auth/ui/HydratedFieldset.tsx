import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Bloque un formulaire du HTML servi tant que React n'est pas prêt, puis le passe en POST.
 * Sans cela, un envoi qui échappe à React part en GET et met les champs dans l'adresse de la page (#1318).
 */
export function HydratedFieldset({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLFieldSetElement>(null)
  const [isReady, setIsReady] = useState(false)

  useLayoutEffect(() => {
    // Après l'activation, un gestionnaire de mots de passe peut appeler form.submit(), que onSubmit ne voit pas.
    const usePost = () => {
      for (const form of ref.current?.querySelectorAll('form') ?? []) form.method = 'post'
    }

    usePost()
    setIsReady(true)

    const observer = new MutationObserver(usePost)
    if (ref.current) observer.observe(ref.current, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  return (
    <fieldset
      ref={ref}
      disabled={!isReady}
      // Pas de voile gris pendant la courte attente, pour éviter un clignotement.
      className={isReady ? undefined : '[&_:disabled]:!opacity-100'}
      style={{ display: 'contents' }}
    >
      {children}
    </fieldset>
  )
}
