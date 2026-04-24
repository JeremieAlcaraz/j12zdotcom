type CalendarIconProps = {
  day: number | string
  month: string
  width?: number
  height?: number
}

export function CalendarIcon({
  day,
  month,
  width = 120,
  height = 120,
}: CalendarIconProps) {
  const safeMonth = String(month).slice(0, 3).toUpperCase()
  const safeDay = String(day)

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`Date ${safeDay} ${safeMonth}`}
    >
      {/* Corps du calendrier */}
      <rect x="10" y="18" width="100" height="92" rx="18" fill="#FDFBFF" stroke="#B99BEA" strokeWidth="3" />

      {/* Bande du mois */}
      <rect x="10" y="18" width="100" height="26" rx="18" fill="#F7A8C4" />
      <rect x="10" y="30" width="100" height="14" fill="#F7A8C4" />

      {/* Anneaux */}
      <rect x="28" y="10" width="8" height="18" rx="4" fill="#C89BEF" />
      <rect x="84" y="10" width="8" height="18" rx="4" fill="#C89BEF" />

      {/* Mois */}
      <text
        x="60"
        y="37"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="white"
        fontFamily="system-ui, sans-serif"
      >
        {safeMonth}
      </text>

      {/* Jour */}
      <text
        x="60"
        y="84"
        textAnchor="middle"
        fontSize="40"
        fontWeight="800"
        fill="#5B3B92"
        fontFamily="system-ui, sans-serif"
      >
        {safeDay}
      </text>
    </svg>
  )
}
