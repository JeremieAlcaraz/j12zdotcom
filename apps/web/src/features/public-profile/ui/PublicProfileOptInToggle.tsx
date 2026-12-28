type PublicProfileOptInToggleProps = {
  checked: boolean
  disabled?: boolean
  label: string
  description: string
  onChange: (checked: boolean) => void
}

export default function PublicProfileOptInToggle({ checked, disabled = false, label, description, onChange }: PublicProfileOptInToggleProps) {
  return (
    <label className="profile-switch">
      <span>
        {label}
        <small>{description}</small>
      </span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} />
    </label>
  )
}
