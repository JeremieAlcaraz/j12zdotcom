import { authClient } from '@/lib/auth-client'

/** Prévient, près d'un bouton d'achat, qu'il faut un compte. Rien à dire à une personne déjà connectée. */
export const CheckoutSignInNote = () => {
  const { data, isPending } = authClient.useSession()
  if (isPending || data?.session) return null
  return <p className="soft-note">Connecte-toi pour retrouver ton achat dans ton compte.</p>
}
