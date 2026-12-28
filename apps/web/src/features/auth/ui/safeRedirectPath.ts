/** Garde une adresse du site, jamais celle d'un autre site. Côté serveur, donner l'origine (Astro.url.origin). */
export function safeRedirectPath(input: string | null | undefined, fallback: string, origin = window.location.origin): string {
  if (!input) return fallback
  try {
    const url = new URL(input, origin)
    // « /.//autre.site » reste sur le site, mais son chemin « //autre.site » en sortirait.
    if (url.origin !== origin || url.pathname.startsWith('//')) return fallback
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}
