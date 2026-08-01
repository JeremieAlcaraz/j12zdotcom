import { describe, expect, test } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CoverSVG } from './CoverSVG.tsx'
import { fitTitleText } from './titleTextFit.ts'

const TITLES = [
  'Second Cerveau Notion léger',
  'Clarifier une base Notion en vrac',
]

function eventFor(title) {
  return {
    title,
    type: 'Atelier',
    meta: {
      day: '27',
      month: 'AOU',
      weekday: 'Jeudi',
      time: '12h30',
      format: 'En ligne',
    },
    mascot: { posture: 'pointing' },
  }
}

function numberAttribute(html, name) {
  const match = html.match(new RegExp(`${name}="([0-9.]+)"`))
  if (!match) throw new Error(`Missing ${name}`)
  return Number(match[1])
}

function mascotImageTag(html) {
  const match = html.match(/<image[^>]*data-mascot-facing="(?:left|right)"[^>]*>/)
  if (!match) throw new Error('Missing mascot image')
  return match[0]
}

describe('event cover layout', () => {
  test('fits the pilot titles inside the fixed OG title zone', () => {
    for (const title of TITLES) {
      const html = renderToStaticMarkup(React.createElement(CoverSVG, {
        format: 'og',
        event: eventFor(title),
      }))
      const zoneWidth = numberAttribute(html, 'data-title-zone-width')
      const lineCount = numberAttribute(html, 'data-title-lines')
      const widths = [...html.matchAll(/data-estimated-width="([0-9.]+)"/g)].map(match => Number(match[1]))

      expect(zoneWidth).toBe(500)
      expect(lineCount).toBeLessThanOrEqual(3)
      expect(widths.length).toBe(lineCount)
      expect(Math.max(...widths)).toBeLessThanOrEqual(zoneWidth)
    }
  })

  test('uses format-aware mascot orientation', () => {
    const ogHtml = renderToStaticMarkup(React.createElement(CoverSVG, {
      format: 'og',
      event: eventFor(TITLES[0]),
    }))
    const cardHtml = renderToStaticMarkup(React.createElement(CoverSVG, {
      format: 'card',
      event: eventFor(TITLES[0]),
    }))

    expect(ogHtml).toContain('data-mascot-facing="right"')
    expect(cardHtml).toContain('data-mascot-facing="left"')
    expect(mascotImageTag(ogHtml)).not.toContain('transform="scale(-1, 1)')
    expect(mascotImageTag(cardHtml)).toContain('transform="scale(-1, 1)')

    const neutralOgHtml = renderToStaticMarkup(React.createElement(CoverSVG, {
      format: 'og',
      event: { ...eventFor(TITLES[1]), mascot: { posture: 'neutral' } },
    }))
    const neutralCardHtml = renderToStaticMarkup(React.createElement(CoverSVG, {
      format: 'card',
      event: { ...eventFor(TITLES[1]), mascot: { posture: 'neutral' } },
    }))

    expect(mascotImageTag(neutralOgHtml)).toContain('transform="scale(-1, 1)')
    expect(mascotImageTag(neutralCardHtml)).not.toContain('transform="scale(-1, 1)')
  })

  test('keeps complete long titles within three bounded lines', () => {
    for (const title of TITLES) {
      const fit = fitTitleText({
        title,
        preferredFontSize: 72,
        minFontSize: 56,
        maxWidth: 500,
        maxLines: 3,
      })

      expect(fit.lines.length).toBeLessThanOrEqual(3)
      expect(fit.lines.join(' ')).toBe(title)
      expect(fit.fontSize).toBeGreaterThanOrEqual(56)
      expect(fit.fontSize).toBeLessThanOrEqual(72)
      expect(fit.textLengths).toBeUndefined()
    }
  })
})
