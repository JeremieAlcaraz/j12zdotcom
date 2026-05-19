import { siteConfig } from '@site/config/siteConfig'

function toJpegFallback(image: string): string | null {
  if (!image.endsWith('.webp')) return null
  return `${image.slice(0, -'.webp'.length)}.jpg`
}

/** Resolve image candidates to full OG-compatible URLs (primary + optional fallback) */
export function resolveOgImageCandidates(image: string | undefined, site: URL | undefined): string[] {
  const pageImage = image || siteConfig.metadata.image
  const fallback = toJpegFallback(pageImage)
  const base = site || siteConfig.site.baseUrl
  return [pageImage, fallback].filter((value): value is string => Boolean(value)).map(value => new URL(value, base).href)
}

/** Resolve an image path to a full OG-compatible URL */
export function resolveOgImage(image: string | undefined, site: URL | undefined): string {
  return resolveOgImageCandidates(image, site)[0]!
}

/** Build a canonical URL from a pathname */
export function resolveCanonicalURL(pathname: string, site: URL | undefined): URL {
  return new URL(pathname, site || siteConfig.site.baseUrl)
}
