type AuthAvatarUser = {
  id?: unknown
  name?: unknown
  email?: unknown
  image?: unknown
  avatarUrl?: unknown
}

function nonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function buildAuthAvatarSeed(user: AuthAvatarUser): string {
  return (
    nonEmptyString(user.name) ??
    nonEmptyString(user.email) ??
    nonEmptyString(user.id) ??
    'user'
  )
}

export function buildAuthAvatarUrl(seed: string): string {
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(seed)}`
}

export function resolveAuthAvatarUrl(user: AuthAvatarUser): string {
  return (
    nonEmptyString(user.image) ??
    nonEmptyString(user.avatarUrl) ??
    buildAuthAvatarUrl(buildAuthAvatarSeed(user))
  )
}
