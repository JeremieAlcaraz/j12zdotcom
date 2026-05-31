type PublicProfileOptInToggleProps = {
  checked: boolean
  disabled?: boolean
  label: string
  description: string
  onChange: (checked: boolean) => void
}

export default function PublicProfileOptInToggle({
  checked,
  disabled = false,
  label,
  description,
  onChange,
}: PublicProfileOptInToggleProps) {
  return (
    <label className={`group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border p-3 text-sm transition-all duration-200 ${
      checked
        ? "border-primary/25 bg-primary/10 shadow-sm shadow-primary/10"
        : "border-base-content/10 bg-base-200/55 hover:border-primary/20 hover:bg-base-200/75"
    } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}>
      <span className="min-w-0">
        <span className="block font-bold text-base-content">{label}</span>
        <span className="mt-1 block text-xs font-medium leading-relaxed text-base-content/75">{description}</span>
      </span>

      <span
        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border p-1 shadow-inner transition-colors duration-200 ${
          checked ? "border-primary/35" : "border-base-content/20 group-hover:border-primary/25"
        }`}
        style={{ background: checked ? "color-mix(in srgb, var(--color-primary) 55%, transparent)" : "color-mix(in srgb, var(--color-base-content) 10%, transparent)" }}
        aria-hidden="true"
      >
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          disabled={disabled}
          onChange={event => onChange(event.target.checked)}
        />
        <span
          className="h-6 w-6 rounded-full shadow-sm transition-all duration-200"
          style={{
            transform: checked ? "translateX(1.5rem)" : "translateX(0)",
            background: checked ? "var(--color-primary-content)" : "color-mix(in srgb, var(--color-base-content) 55%, transparent)",
          }}
        />
      </span>
    </label>
  )
}
