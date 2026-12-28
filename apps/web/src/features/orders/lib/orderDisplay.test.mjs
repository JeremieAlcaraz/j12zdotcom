import { describe, expect, it } from 'bun:test'
import { describeOrder, formatAmount, formatDay, orderStatus } from './orderDisplay'

const order = { ref: 'a', paidAt: '2026-12-26T17:28:00.000Z', customerEmail: 'a@example.com', amountCents: 2500, currency: 'eur', paymentStatus: 'paid' }
const partial = { refundedCents: 1000, isFull: false }
const full = { refundedCents: 2500, isFull: true }

describe('mes commandes', () => {
  it('donne un libellé neutre et aucun bouton à une ancienne commande sans nom', () => {
    expect(describeOrder(order)).toMatchObject({ name: 'Achat sur le site' })
    expect(describeOrder(order).next).toBeUndefined()
  })

  it('ne propose un bouton que si sa destination existe', () => {
    const ticket = { ...order, productSlug: 'ticket-violet' }
    const coaching = { ...order, productName: 'Coaching Notion · 1 session' }
    expect(describeOrder(ticket)).toMatchObject({ name: 'Ticket Violet', next: { href: '/events' } })
    expect(describeOrder(coaching)).toMatchObject({ name: 'Coaching Notion, 1 session', next: { label: 'Choisir ma date' } })
    expect(describeOrder({ ...order, productName: 'Second Cerveau, template Notion' }).next).toBeUndefined()
    expect(describeOrder(ticket, full).next).toBeUndefined()
    expect(describeOrder({ ...ticket, paymentStatus: 'failed' }).next).toBeUndefined()
  })

  it('affiche le remboursement', () => {
    expect(orderStatus(order).label).toBe('Payée')
    expect(orderStatus(order, partial).label).toBe('Remboursée en partie')
    expect(orderStatus(order, full).label).toBe('Remboursée')
  })

  it('écrit les montants et les dates en français', () => {
    expect(formatAmount(2500, 'eur').replace(/\s/g, ' ')).toBe('25 €')
    expect(formatAmount(1990, 'eur').replace(/\s/g, ' ')).toBe('19,90 €')
    expect(formatDay('2026-12-01T12:00:00.000Z')).toBe('1er décembre 2026')
  })
})
