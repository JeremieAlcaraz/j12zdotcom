import { expect, it } from 'bun:test'
import { getUnregisterNotice } from './unregisterNotice'

it('announces what happens to the ticket before unregistering', () => {
  expect(getUnregisterNotice({ ticket: 'paid', refundable: true })).toContain('Ticket Violet te sera rendu')
  expect(getUnregisterNotice({ ticket: 'paid', refundable: false })).toContain('Ticket Violet ne te sera pas rendu')
  expect(getUnregisterNotice({ ticket: 'free', refundable: false })).toBe('Ton Ticket Rose ne te sera pas rendu.')
  expect(getUnregisterNotice({ ticket: 'unknown', refundable: false })).toBe('Ton ticket ne te sera pas rendu.')
  expect(getUnregisterNotice({ ticket: 'none', refundable: false })).toContain('aucun ticket')
})
