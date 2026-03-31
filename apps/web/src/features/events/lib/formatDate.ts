/**
 * Formate un eventDate ISO en string d'affichage lisible.
 * Ex: "2026-04-03T19:00:00+02:00" → "Jeu 3 Avr · 19h00"
 * Fallback sur le legacy `date` string si eventDate absent.
 */
const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']

export function formatEventDate(eventDate: string): string {
  const d = new Date(eventDate)
  if (isNaN(d.getTime())) return eventDate
  const day = DAYS[d.getDay()]
  const date = d.getDate()
  const month = MONTHS[d.getMonth()]
  const hours = d.getHours().toString().padStart(2, '0')
  const minutes = d.getMinutes().toString().padStart(2, '0')
  return `${day} ${date} ${month} · ${hours}h${minutes}`
}

/** Retourne le label de date à afficher : eventDate formaté si disponible, sinon date legacy. */
export function resolveDisplayDate(eventDate?: string, dateLegacy?: string): string {
  if (eventDate) return formatEventDate(eventDate)
  return dateLegacy ?? ''
}
