import AccountBilling from './AccountBilling'
import AccountPage from './AccountPage'
import AccountPublicPage from './AccountPublicPage'
import AccountSecurity from './AccountSecurity'
import AccountTickets from './AccountTickets'

/** Page « Mon compte » : tickets, page publique, adresse de facturation et sécurité. */
export default function AuthSettingsView() {
  return (
    <AccountPage>
      <AccountTickets />
      <AccountPublicPage />
      <AccountBilling />
      <AccountSecurity />
    </AccountPage>
  )
}
