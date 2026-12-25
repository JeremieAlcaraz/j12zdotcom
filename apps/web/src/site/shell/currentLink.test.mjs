import { describe, expect, it } from 'bun:test'
import { isCurrentLink } from './currentLink.ts'

describe('menu current link', () => {
  it('matches the page itself, with or without a trailing slash', () => {
    expect(isCurrentLink('/shop', '/shop')).toBe(true)
    expect(isCurrentLink('/shop', '/shop/')).toBe(true)
  })

  it('matches sub-pages', () => {
    expect(isCurrentLink('/shop', '/shop/ticket-violet')).toBe(true)
    expect(isCurrentLink('/accompagnement', '/accompagnement/ia')).toBe(true)
  })

  it('does not match other pages', () => {
    expect(isCurrentLink('/shop', '/shopping')).toBe(false)
    expect(isCurrentLink('/shop', '/accompagnement')).toBe(false)
    expect(isCurrentLink('/', '/shop')).toBe(false)
    expect(isCurrentLink('/blog', '/')).toBe(false)
  })
})
