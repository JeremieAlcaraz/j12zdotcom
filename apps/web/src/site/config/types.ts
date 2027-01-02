export type NavLink = {
  href?: string
  label: string
  icon?: string
  children?: NavLink[]
  tooltip?: string
  disabled?: boolean
  /** Ouvre la fenêtre de recherche. `href` sert sans JavaScript. */
  opensSearch?: boolean
}
