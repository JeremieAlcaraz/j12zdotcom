export const RESPONSIVE_PREVIEW_PARAM = '__j12z_responsive_preview'

export const RESPONSIVE_VIEWPORT_PRESETS = [
  { id: 'mobile-small', label: 'Mobile S', width: 375, height: 812 },
  { id: 'mobile', label: 'Mobile', width: 390, height: 844 },
  { id: 'tablet', label: 'Tablette', width: 768, height: 1024 },
  { id: 'laptop', label: 'Laptop', width: 1024, height: 768 },
  { id: 'desktop', label: 'Desktop', width: 1280, height: 800 },
] as const

export function getTailwindBreakpoint(width: number): string {
  if (width >= 1536) return '2xl'
  if (width >= 1280) return 'xl'
  if (width >= 1024) return 'lg'
  if (width >= 768) return 'md'
  if (width >= 640) return 'sm'
  return 'all'
}

export function normalizeResponsivePreviewPath(
  input: string | null | undefined,
  origin: string
): string {
  if (!input?.trim()) return '/'

  try {
    const url = new URL(input, origin)
    if (url.origin !== origin || url.pathname === '/dev/responsive') return '/'

    url.searchParams.delete(RESPONSIVE_PREVIEW_PARAM)
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return '/'
  }
}

export function withResponsivePreviewParam(path: string, origin: string): string {
  const normalizedPath = normalizeResponsivePreviewPath(path, origin)
  const url = new URL(normalizedPath, origin)
  url.searchParams.set(RESPONSIVE_PREVIEW_PARAM, '1')
  return `${url.pathname}${url.search}${url.hash}`
}
