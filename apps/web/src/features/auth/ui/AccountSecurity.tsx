import {
  AuthUIContext,
  ChangePasswordCard,
  DeleteAccountCard,
  ProvidersCard,
  SessionsCard,
} from '@daveyplate/better-auth-ui'
import { useContext } from 'react'

import AccountRow from './AccountRow'
import { accountSecurityLocalization as localization } from './auth-ui.localization'
import { accountSecurityClassNames as classNames } from './auth-ui.theme'

/** Mot de passe, Google, appareils et suppression du compte : cartes de better-auth-ui, une par ligne. */
export default function AccountSecurity() {
  const { hooks: { useListAccounts, useListSessions } } = useContext(AuthUIContext)
  const { data: accounts, isPending, refetch } = useListAccounts()
  const { data: sessions } = useListSessions()

  const hasPassword = accounts?.some(account => account.providerId === 'credential')
  const hasGoogle = accounts?.some(account => account.providerId === 'google')
  const shared = { classNames, localization, accounts, isPending, skipHook: true }

  return (
    <section className="soft-wrap soft-section" aria-labelledby="securite-titre">
      <h2 id="securite-titre">Connexion et sécurité</h2>
      <div className="account-rows">
        <AccountRow title="Mot de passe" description="Pour te connecter avec ton email" action={accounts && !hasPassword ? 'Ajouter' : 'Changer'}>
          {accounts && !hasPassword && <p>Si tu en veux un, je t’envoie un email avec un lien pour le choisir.</p>}
          <ChangePasswordCard {...shared} />
        </AccountRow>
        <AccountRow title="Compte Google" description={!accounts ? 'Pour te connecter en un clic' : hasGoogle ? 'Relié à ton compte' : 'Pas encore relié'} action="Gérer">
          <p>Avec Google, tu te connectes en un clic.</p>
          <ProvidersCard {...shared} refetch={refetch} className="account-providers" />
        </AccountRow>
        <AccountRow
          title="Appareils connectés"
          description={sessions ? `${sessions.length} appareil${sessions.length > 1 ? 's' : ''}` : 'Là où ton compte est ouvert'}
          action="Voir"
        >
          <SessionsCard classNames={classNames} localization={localization} />
        </AccountRow>
        <AccountRow title="Supprimer mon compte" description="Je t’envoie un mail pour confirmer" action="Continuer">
          <p>J’efface pour toujours ton compte, tes connexions (mot de passe et Google), ta page publique, ton adresse de facturation, ta carte enregistrée pour payer, tes tickets, tes Love Coins et tes avis. J’annule aussi tes ateliers à venir.</p>
          <p>Je garde tes commandes et tes factures pour la comptabilité, tes ateliers passés, et tes commentaires sans ton nom.</p>
          <DeleteAccountCard {...shared} />
        </AccountRow>
      </div>
    </section>
  )
}
