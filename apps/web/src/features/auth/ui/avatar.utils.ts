type AuthAvatarUser = {
  id?: unknown
  name?: unknown
  image?: unknown
  avatarUrl?: unknown
}

const MAX_AVATAR_INPUT_BYTES = 10 * 1024 * 1024 // 10 MB hard limit
const MAX_GIF_INPUT_BYTES = 4 * 1024 * 1024 // keep GIF lightweight while preserving animation
const MAX_AVATAR_DIMENSION = 1024
const AVATAR_WEBP_QUALITY = 0.82

function nonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('read_failed'))
    reader.readAsDataURL(file)
  })
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image_decode_failed'))
    img.src = dataUrl
  })
}

/** L'adresse mail n'y entre jamais : ce texte part chez DiceBear et reste lisible dans l'adresse de l'image. */
export function buildAuthAvatarSeed(user: AuthAvatarUser): string {
  return (
    nonEmptyString(user.name) ??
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

export async function optimizeAvatarForUpload(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('invalid_type')
  }

  if (file.size > MAX_AVATAR_INPUT_BYTES) {
    throw new Error('too_large_hard')
  }

  // Keep GIF as-is to preserve animation.
  if (file.type === 'image/gif') {
    if (file.size > MAX_GIF_INPUT_BYTES) {
      throw new Error('gif_too_large')
    }
    return readFileAsDataURL(file)
  }

  const sourceDataUrl = await readFileAsDataURL(file)
  const image = await loadImage(sourceDataUrl)

  const longestSide = Math.max(image.width, image.height)
  const scale = longestSide > MAX_AVATAR_DIMENSION ? MAX_AVATAR_DIMENSION / longestSide : 1

  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return sourceDataUrl
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, width, height)

  const webp = canvas.toDataURL('image/webp', AVATAR_WEBP_QUALITY)
  if (!webp || webp === 'data:,') {
    return sourceDataUrl
  }

  return webp
}
