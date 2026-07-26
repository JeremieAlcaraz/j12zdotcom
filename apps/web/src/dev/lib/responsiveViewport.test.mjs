import { describe, expect, test } from 'bun:test'
import {
  getTailwindBreakpoint,
  normalizeResponsivePreviewPath,
  withResponsivePreviewParam,
} from './responsiveViewport.ts'

const origin = 'https://dev.jeremiealcaraz.com'

describe('getTailwindBreakpoint', () => {
  test.each([
    [0, 'all'],
    [639, 'all'],
    [640, 'sm'],
    [767, 'sm'],
    [768, 'md'],
    [1024, 'lg'],
    [1280, 'xl'],
    [1536, '2xl'],
  ])('maps %i px to %s', (width, breakpoint) => {
    expect(getTailwindBreakpoint(width)).toBe(breakpoint)
  })
})

describe('normalizeResponsivePreviewPath', () => {
  test('keeps same-origin paths, queries and hashes', () => {
    expect(normalizeResponsivePreviewPath('/events?page=2#past', origin)).toBe(
      '/events?page=2#past'
    )
  })

  test('rejects external origins and recursive simulator URLs', () => {
    expect(normalizeResponsivePreviewPath('https://example.com/events', origin)).toBe('/')
    expect(normalizeResponsivePreviewPath('/dev/responsive?url=/events', origin)).toBe('/')
  })

  test('removes an existing preview marker', () => {
    expect(
      normalizeResponsivePreviewPath('/blog?__j12z_responsive_preview=1&tag=astro', origin)
    ).toBe('/blog?tag=astro')
  })
})

describe('withResponsivePreviewParam', () => {
  test('adds the iframe marker without losing the existing query', () => {
    expect(withResponsivePreviewParam('/blog?tag=astro', origin)).toBe(
      '/blog?tag=astro&__j12z_responsive_preview=1'
    )
  })
})
