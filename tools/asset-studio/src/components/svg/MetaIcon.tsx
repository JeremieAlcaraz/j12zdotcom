export type MetaIconName = 'calendar' | 'online' | 'location'

type MetaIconProps = {
  name: MetaIconName
  x: number
  y: number
  size: number
}

export function MetaIcon({ name, x, y, size }: MetaIconProps) {
  const scale = size / 24

  return (
    <g
      data-meta-icon={name}
      transform={`translate(${x} ${y - size / 2}) scale(${scale})`}
      fill="none"
      stroke="#4b2b7c"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'calendar' ? (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18" />
          <path d="M8 14h2M14 14h2M8 17h2M14 17h2" />
        </>
      ) : null}
      {name === 'online' ? (
        <>
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M8 21h8M12 17v4" />
          <path d="m10 8 5 2.5-5 2.5Z" />
        </>
      ) : null}
      {name === 'location' ? (
        <>
          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      ) : null}
    </g>
  )
}
