import { describe, expect, test } from 'bun:test'
import { TransactionalEmailTemplateRenderer } from '../src/index.ts'
import { renderTicketVioletEmail } from '../src/orders/TicketVioletEmail.tsx'

const order = {
  customerEmail: 'client@example.test',
  productName: 'Ticket Violet',
  amountTotal: 2500,
  currency: 'eur',
  stripeSessionId: 'cs_test_0000A1B2C3D4E5F6',
  testimonialUrl: 'https://site.example/testimonial?offerSlug=ticket-violet',
  paidAt: '2026-12-26T23:30:00.000Z',
  siteUrl: 'https://site.example/',
}
const render = (data) => new TransactionalEmailTemplateRenderer().render({
  to: 'client@example.test',
  template: 'order_confirmation',
  data,
})
const plain = (value) => value.replace(/[\u00a0\u202f]/g, ' ')

describe('mail du Ticket Violet', () => {
  test('montre la commande réelle et les liens du site, en HTML et en texte', async () => {
    const mail = await render({ ...order, ticketVioletCredited: true })
    expect(mail.subject).toBe('Ton Ticket Violet est à toi')
    expect(mail.replyTo).toBe('you@example.com')
    for (const body of [mail.html, mail.text].map(plain)) {
      expect(body).toContain('25,00 €')
      expect(body).toContain('27 décembre 2026') // 23 h 30 UTC : déjà le lendemain à Paris
      expect(body).toContain('#A1B2C3D4E5F6')
      for (const path of ['/events', '/auth/settings', '/contact', '/mentions-legales']) {
        expect(body).toContain(`https://site.example${path}`)
      }
      expect(body).not.toContain('testimonial')
      expect(body).not.toMatch(/\b(vous|votre)\b/i)
    }
  })

  test('joint l’image affichée en haut du mail', async () => {
    const { html, attachments } = await render({ ...order, ticketVioletCredited: true })
    expect(attachments).toHaveLength(1)
    expect(html).toContain(`src="cid:${attachments[0].cid}"`)
    expect(html).toContain('alt="Merci ! Ton Ticket Violet est à toi"')
    expect(Buffer.from(attachments[0].content, 'base64').subarray(1, 4).toString()).toBe('PNG')
  })

  test('part quand même, titre écrit, si l’image manque', async () => {
    const { html, attachments } = await renderTicketVioletEmail(order, new URL('file:///absente.png'))
    expect(attachments).toEqual([])
    expect(html).not.toContain('<img')
    expect(html).toContain('Merci ! Ton Ticket Violet est à toi</h1>')
  })

  test('ne change pas le mail des autres achats, ni celui d’un ticket sans compte', async () => {
    const mail = await render({ ...order, productName: 'Template Notion', ticketVioletCredited: false })
    expect(mail.subject).toBe('Confirmation de commande — Template Notion')
    expect(mail.html).toContain('testimonial')
    expect(mail.attachments).toEqual([])
    expect(mail.replyTo).toBeUndefined()
  })
})
