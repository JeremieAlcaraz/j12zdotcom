export type NavLink = {
  href?: string
  label: string
  icon?: string
  children?: NavLink[]
  tooltip?: string
  disabled?: boolean
}
