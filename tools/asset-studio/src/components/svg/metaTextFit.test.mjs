import { describe, expect, test } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CoverSVG } from './CoverSVG.tsx'
import { estimateMetaTextWidth, fitMetaText } from './metaTextFit.ts'

const OG_MAX_LABEL_WIDTH = 270 - 54 - 18
const CARD_MAX_LABEL_WIDTH = 500 - 54 - 18

describe('fitMetaText', () => {
  test('keeps short labels at their preferred size without stretching', () => {
    const fit = fitMetaText({
      label: 'En ligne',
      preferredFontSize: 20,
      minFontSize: 16,
      maxWidth: OG_MAX_LABEL_WIDTH,
    })

    expect(fit).toEqual({ fontSize: 20 })
  })

  test('reduces long French OG labels while keeping them readable', () => {
    for (const label of [
      'Jeudi 30 Juillet à 12h30',
      'Vendredi 30 Septembre à 12h30',
      'En ligne - Google Meet',
      'En présentiel - Aix-en-Provence',
    ]) {
      const fit = fitMetaText({
        label,
        preferredFontSize: 20,
        minFontSize: 16,
        maxWidth: OG_MAX_LABEL_WIDTH,
      })

      expect(fit.fontSize).toBeGreaterThanOrEqual(16)
      if (fit.textLength === undefined) {
        expect(estimateMetaTextWidth(label, fit.fontSize)).toBeLessThanOrEqual(OG_MAX_LABEL_WIDTH)
      } else {
        expect(fit.textLength).toBe(OG_MAX_LABEL_WIDTH)
      }
    }
  })

  test('keeps realistic card-format labels at the preferred larger size', () => {
    const fit = fitMetaText({
      label: 'Vendredi 30 Septembre à 12h30',
      preferredFontSize: 24,
      minFontSize: 18,
      maxWidth: CARD_MAX_LABEL_WIDTH,
    })

    expect(fit).toEqual({ fontSize: 24 })
  })

  test('uses compact semantic labels before applying glyph compression', () => {
    const html = renderToStaticMarkup(React.createElement(CoverSVG, {
      format: 'og',
      event: {
        title: 'Événement test',
        type: 'Atelier',
        meta: {
          day: '30',
          month: 'SEP',
          weekday: 'Vendredi',
          time: '12h30',
          format: 'Présentiel',
          location: 'Aix-en-Provence',
        },
        mascot: { posture: 'neutral' },
      },
    }))

    expect(html).toContain('Ven. 30 sept. · 12h30')
    expect(html).toContain('À Aix-en-Provence')
    expect(html).not.toContain('Vendredi 30 Septembre à 12h30')
    expect(html).not.toContain('En présentiel - Aix-en-Provence')
  })

  test('uses bounded SVG text fitting only for extreme labels', () => {
    const fit = fitMetaText({
      label: 'En présentiel - Saint-Rémy-en-Bouzemont-Saint-Genest-et-Isson',
      preferredFontSize: 20,
      minFontSize: 16,
      maxWidth: OG_MAX_LABEL_WIDTH,
    })

    expect(fit).toEqual({ fontSize: 16, textLength: OG_MAX_LABEL_WIDTH })
  })
})
