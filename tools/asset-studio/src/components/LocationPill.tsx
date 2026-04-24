type LocationPillProps = {
  children: string
}

export function LocationPill({ children }: LocationPillProps) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-purple-700 opacity-80">
      <span aria-hidden="true">📍</span>
      {children}
    </span>
  )
}
