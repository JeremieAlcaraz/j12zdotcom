export function toJpegFallback(image: string | null | undefined): string | null {
  if (!image) return null
  if (!image.startsWith('/covers/')) return null
  if (!image.endsWith('.webp')) return null
  return `${image.slice(0, -'.webp'.length)}.jpg`
}
