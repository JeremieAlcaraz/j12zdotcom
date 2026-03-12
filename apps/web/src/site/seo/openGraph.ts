import { siteConfig } from '@site/config/siteConfig'

/** Resolve an image path to a full OG-compatible URL */
export function resolveOgImage(image: string | undefined, site: URL | undefined): string {
  const pageImage = image || siteConfig.metadata.image
  return new URL(pageImage, site || siteConfig.site.baseUrl).href
}

/** Build a canonical URL from a pathname */
export function resolveCanonicalURL(pathname: string, site: URL | undefined): URL {
  return new URL(pathname, site || siteConfig.site.baseUrl)
}
