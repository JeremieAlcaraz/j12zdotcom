import AccountPage from './AccountPage'
import AccountPublicPage from './AccountPublicPage'
import AccountSecurity from './AccountSecurity'
import AccountTickets from './AccountTickets'

/** Page « Mon compte » : tickets, page publique et sécurité. */
export default function AuthSettingsView() {
  return (
    <AccountPage>
      <AccountTickets />
      <AccountPublicPage />
      <AccountSecurity />
    </AccountPage>
  )
}
