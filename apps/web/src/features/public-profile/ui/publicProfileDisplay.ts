import type { PublicProfileBadgeDto, PublicProfileEventDto } from "@jeremie/domain"

const BADGES: Record<string, { label: string; image: string }> = {
  "ticket-rose-x2": { label: "Deux Tickets Roses", image: "/badges/badge-ticket-clean-layered.svg" },
  "profile-completed": { label: "Profil complet", image: "/badges/badge-profil.svg" },
  "event-participant": { label: "Premier atelier", image: "/badges/badge-atelier.svg" },
  "workshop-regular": { label: "Fidèle des ateliers", image: "/badges/badge-habitue.svg" },
  "shared-testimonial": { label: "Avis partagé", image: "/badges/badge-avis.svg" },
}

export function describeBadge({ id, label }: PublicProfileBadgeDto): { label: string; image: string } {
  return BADGES[id] ?? { label, image: "/badges/badge-profil.svg" }
}

const formatParis = (startAt: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", ...options }).format(new Date(startAt))

export function eventDay(startAt: string): { weekday: string; day: string; month: string } {
  return {
    weekday: formatParis(startAt, { weekday: "short" }),
    day: formatParis(startAt, { day: "numeric" }),
    month: formatParis(startAt, { month: "long" }),
  }
}

function eventPlace({ location, format }: PublicProfileEventDto): string | undefined {
  const place = location || format
  return place?.toLowerCase() === "en ligne" ? "en ligne" : place
}

/** « 12 h 30, en ligne » pour un atelier à venir, « Déjà suivi » ensuite. */
export function eventNote(event: PublicProfileEventDto): string {
  if (event.status === "past") return "Déjà suivi"
  const time = event.startAt && formatParis(event.startAt, { hour: "2-digit", minute: "2-digit" }).replace(":", " h ")
  return [time, eventPlace(event)].filter(Boolean).join(", ") || "À venir"
}

/** « Jeudi 21 janvier, en ligne » */
export function eventSummary(event: PublicProfileEventDto): string {
  const day = event.startAt ? formatParis(event.startAt, { weekday: "long", day: "numeric", month: "long" }) : event.date
  const summary = [day, event.status === "past" ? "déjà suivi" : eventPlace(event)].filter(Boolean).join(", ")
  return summary.charAt(0).toUpperCase() + summary.slice(1)
}

export function getInitials(displayName: string): string {
  return displayName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase() ?? "").join("") || "?"
}
