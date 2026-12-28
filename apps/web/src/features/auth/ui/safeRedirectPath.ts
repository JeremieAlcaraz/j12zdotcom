/** Garde une adresse du site, jamais celle d'un autre site. À utiliser dans le navigateur. */
export function safeRedirectPath(input: string | undefined, fallback: string): string {
  if (!input) return fallback
  try {
    const url = new URL(input, window.location.origin)
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : fallback
  } catch {
    return fallback
  }
}
