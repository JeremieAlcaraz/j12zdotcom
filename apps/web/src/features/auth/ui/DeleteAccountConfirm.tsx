import { useState } from 'react'

type Status = 'idle' | 'loading' | 'done' | 'expired' | 'last-admin' | 'error'

/** Dernière étape, ouverte depuis le mail : rien n'est effacé avant ce clic. */
export default function DeleteAccountConfirm({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>(token ? 'idle' : 'expired')

  const deleteAccount = async () => {
    setStatus('loading')
    const response = await fetch(`/api/auth/delete-user/callback?token=${encodeURIComponent(token)}`, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    }).catch(() => null)
    if (response?.ok) {
      setStatus('done')
      return
    }

    const code = ((await response?.json().catch(() => null)) as { code?: string } | null)?.code
    if (code === 'FAILED_TO_GET_USER_INFO') {
      const { pathname, search } = window.location
      window.location.href = `/auth/signin?redirect=${encodeURIComponent(pathname + search)}`
      return
    }
    setStatus(code === 'INVALID_TOKEN' ? 'expired' : code === 'LAST_ADMIN' ? 'last-admin' : 'error')
  }

  if (status === 'done') {
    return (
      <div className="auth-message" role="status">
        <h2>Ton compte est supprimé</h2>
        <p>Merci pour le bout de chemin. Tu peux revenir quand tu veux.</p>
        <a className="soft-button" href="/">Retour à l’accueil</a>
      </div>
    )
  }

  if (status === 'expired') {
    return (
      <div className="auth-message" role="status">
        <h2>Ce lien ne marche plus</h2>
        <p>Il dure 1 heure et ne sert qu’une fois, avec le compte qui l’a demandé. Rien n’a été effacé avec ce lien.</p>
        <a className="soft-button" href="/auth/settings">Retour à mon compte</a>
      </div>
    )
  }

  if (status === 'last-admin') {
    return (
      <div className="auth-message" role="alert">
        <h2>Je garde ce compte</h2>
        <p>C’est le dernier compte admin du site. Donne d’abord ce rôle à quelqu’un d’autre.</p>
        <a className="soft-button" href="/auth/settings">Retour à mon compte</a>
      </div>
    )
  }

  return (
    <div className="auth-message">
      <h2>Supprimer mon compte</h2>
      <p>J’efface pour toujours ton compte, tes connexions (mot de passe et Google), ta page publique, ton adresse de facturation, ta carte enregistrée pour payer, tes tickets, tes Love Coins et tes avis. J’annule aussi tes ateliers à venir.</p>
      <p>Je garde tes commandes et tes factures pour la comptabilité, tes ateliers passés, et tes commentaires sans ton nom.</p>
      {status === 'error' && <p role="alert"><strong>La suppression n’a pas marché. Réessaie dans un instant.</strong></p>}
      <button type="button" className="soft-button" disabled={status === 'loading'} onClick={() => void deleteAccount()}>
        {status === 'loading' ? 'Suppression…' : 'Supprimer mon compte pour toujours'}
      </button>
      <a className="soft-link" href="/auth/settings">Garder mon compte</a>
    </div>
  )
}
