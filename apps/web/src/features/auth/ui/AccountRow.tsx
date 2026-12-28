import type { ReactNode } from 'react'

interface AccountRowProps {
  title: string
  description: ReactNode
  /** Texte du bouton quand la ligne est fermée. */
  action: string
  children: ReactNode
}

/** Une ligne qui s'ouvre, à ranger dans une liste « account-rows ». */
export default function AccountRow({ title, description, action, children }: AccountRowProps) {
  return (
    <details className="account-row">
      <summary>
        <b>{title}</b>
        <span className="account-row__description">{description}</span>
        <span className="soft-link account-toggle">
          <span>{action}</span>
          <span>Fermer</span>
        </span>
      </summary>
      <div className="account-row__content">{children}</div>
    </details>
  )
}
