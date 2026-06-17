import type { PublicProfileBadge } from "./public-profile.types"

export const PUBLIC_PROFILE_BADGE_IDS = [
  "ticket-rose-x2",
  "profile-completed",
  "event-participant",
  "workshop-regular",
  "shared-testimonial",
] as const

export type PublicProfileBadgeId = (typeof PUBLIC_PROFILE_BADGE_IDS)[number]

export type PublicProfileBadgeKind =
  | "automatic"
  | "manual"
  | "rare"
  | "bonus"

export type PublicProfileBadgeDefinition = {
  id: PublicProfileBadgeId
  label: string
  description: string
  kind: PublicProfileBadgeKind
  assetKey?: string
  icon?: string
  order: number
  exposeEarnedAt: boolean
}

export type PublicProfileBadgeAssignment = {
  id: string
  userId: string
  badgeId: string
  active: boolean
  earnedAt?: Date
  createdAt: Date
  updatedAt: Date
}

export type UpsertPublicProfileBadgeAssignmentInput = {
  userId: string
  badgeId: PublicProfileBadgeId
  earnedAt?: Date
}

export type RevokePublicProfileBadgeAssignmentInput = {
  userId: string
  badgeId: PublicProfileBadgeId
}

export type PublicProfileBadgeAssignmentRepository = {
  listActiveByUser(userId: string): Promise<PublicProfileBadgeAssignment[]>
  upsertAssignment(input: UpsertPublicProfileBadgeAssignmentInput): Promise<PublicProfileBadgeAssignment>
  revokeAssignment(input: RevokePublicProfileBadgeAssignmentInput): Promise<PublicProfileBadgeAssignment | null>
}

export const PUBLIC_PROFILE_BADGE_CATALOG = [
  {
    id: "ticket-rose-x2",
    label: "Ticket rose x2",
    description: "Double doucement le quota mensuel de tickets roses.",
    kind: "bonus",
    assetKey: "badge-ticket-clean-layered",
    order: 10,
    exposeEarnedAt: false,
  },
  {
    id: "profile-completed",
    label: "Profil complété",
    description: "Profil public rempli avec soin.",
    kind: "automatic",
    order: 20,
    exposeEarnedAt: false,
  },
  {
    id: "event-participant",
    label: "A rejoint un événement",
    description: "A participé à au moins un événement public.",
    kind: "automatic",
    order: 30,
    exposeEarnedAt: false,
  },
  {
    id: "workshop-regular",
    label: "Habitué·e des ateliers",
    description: "Revient régulièrement aux ateliers publics.",
    kind: "automatic",
    order: 40,
    exposeEarnedAt: false,
  },
  {
    id: "shared-testimonial",
    label: "Voix douce",
    description: "A partagé un retour public approuvé.",
    kind: "automatic",
    order: 50,
    exposeEarnedAt: false,
  },
] as const satisfies readonly PublicProfileBadgeDefinition[]

const PUBLIC_PROFILE_BADGE_ID_SET = new Set<string>(PUBLIC_PROFILE_BADGE_IDS)

function clonePublicProfileBadgeDefinition(definition: PublicProfileBadgeDefinition): PublicProfileBadgeDefinition {
  return { ...definition }
}

export function isPublicProfileBadgeId(id: string): id is PublicProfileBadgeId {
  return PUBLIC_PROFILE_BADGE_ID_SET.has(id)
}

export function getPublicProfileBadgeDefinition(id: string): PublicProfileBadgeDefinition | null {
  const definition = PUBLIC_PROFILE_BADGE_CATALOG.find(badge => badge.id === id)
  return definition ? clonePublicProfileBadgeDefinition(definition) : null
}

export function listPublicProfileBadgeDefinitions(): PublicProfileBadgeDefinition[] {
  return PUBLIC_PROFILE_BADGE_CATALOG.map(clonePublicProfileBadgeDefinition)
}

export function makePublicProfileBadgeFromDefinition(
  id: PublicProfileBadgeId,
  options: { earnedAt?: Date } = {}
): PublicProfileBadge {
  const definition = getPublicProfileBadgeDefinition(id)
  if (!definition) throw new Error(`Unknown public profile badge id: ${id}`)

  return {
    id: definition.id,
    label: definition.label,
    description: definition.description,
    icon: definition.icon,
    assetKey: definition.assetKey,
    ...(definition.exposeEarnedAt && options.earnedAt ? { earnedAt: options.earnedAt } : {}),
  }
}
