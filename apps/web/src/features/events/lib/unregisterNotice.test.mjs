import { expect, it } from 'bun:test'
import { getRefundRuleNotice, getUnregisterNotice } from './unregisterNotice'

const info = (ticket, refundable = false, hasStarted = false) => ({ ticket, refundable, hasStarted })

it('announces what happens to the ticket before unregistering', () => {
  expect(getUnregisterNotice(info('paid', true))).toContain('Ticket Violet te sera rendu')
  expect(getUnregisterNotice(info('paid'))).toBe('L’événement commence dans moins de 24 h : ton Ticket Violet ne te sera pas rendu.')
  expect(getUnregisterNotice(info('paid', false, true))).toBe('L’événement a déjà commencé : ton Ticket Violet ne te sera pas rendu.')
  expect(getUnregisterNotice(info('free'))).toBe('Ton Ticket Rose ne te sera pas rendu.')
  expect(getUnregisterNotice(info('unknown'))).toBe('Ton ticket ne te sera pas rendu.')
  expect(getUnregisterNotice(info('none'))).toContain('aucun ticket')
})

it('announces the 24 h rule at registration for paid tickets only', () => {
  expect(getRefundRuleNotice(info('paid', true))).toBe('Ticket Violet rendu si tu te désinscris au moins 24 h avant.')
  expect(getRefundRuleNotice(info('paid'))).toContain('ne sera pas rendu')
  for (const ticket of ['free', 'none', 'unknown']) expect(getRefundRuleNotice(info(ticket))).toBeNull()
})
