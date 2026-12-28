import { describe, expect, it } from 'bun:test'
import { invoiceAmount, invoiceDate, invoiceTitle, splitIntoSheets } from './invoiceDisplay.ts'

const space = { firstStart: 400, nextStart: 80, closing: 150, end: 950 }

describe('feuilles de la facture', () => {
  it('garde une seule feuille tant que le total tient', () => {
    expect(splitIntoSheets([80], space)).toEqual([1])
    expect(splitIntoSheets([80, 80, 80, 80, 80], space)).toEqual([5])
  })

  it('ne perd aucune ligne et emmène la dernière avec le total', () => {
    expect(splitIntoSheets(Array(6).fill(80), space)).toEqual([5, 1])
    expect(splitIntoSheets(Array(7).fill(80), space)).toEqual([6, 1])
    for (const count of [1, 10, 17, 40]) {
      expect(splitIntoSheets(Array(count).fill(80), space).reduce((total, rows) => total + rows, 0)).toBe(count)
    }
  })

  it('met le total seul après une ligne très haute', () => {
    expect(splitIntoSheets([500], space)).toEqual([1, 0])
  })
})

describe('textes de la facture', () => {
  it('écrit les jours, les montants et le nom du fichier', () => {
    expect(invoiceDate('2027-01-01')).toBe('1er janvier 2027')
    expect(invoiceAmount(2500, 'eur').replace(/\s/g, ' ')).toBe('25,00 €')
    expect(invoiceTitle({ number: 'WEB-2026-0001' })).toBe('Facture-WEB-2026-0001')
    expect(invoiceTitle({ number: null })).toBe('Exemple-de-facture')
  })
})
