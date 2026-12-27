import { describe, expect, test } from 'bun:test'
import { TransactionalEmailTemplateRenderer } from '../src/index.ts'
import { renderPurchaseEmail } from '../src/orders/PurchaseEmail.tsx'

const order = {
  productName: 'Ticket Violet',
  amountTotal: 2500,
  currency: 'eur',
  stripeSessionId: 'cs_test_0000A1B2C3D4E5F6',
  paidAt: '2026-12-26T23:30:00.000Z',
  siteUrl: 'https://site.example/',
}
const render = (data) => new TransactionalEmailTemplateRenderer().render({
  to: 'client@example.test',
  template: 'order_confirmation',
  data,
})
const plain = (value) => value.replace(/[\u00a0\u202f]/g, ' ')


const mails = [
  { purchase: 'ticket', subject: 'Ton Ticket Violet est à toi', title: 'Merci ! Ton Ticket Violet est à toi', links: ['https://site.example/events', 'https://site.example/auth/settings'] },
  { purchase: 'ticket-without-account', subject: 'Il me manque ton compte pour ajouter ton ticket', title: 'Merci ! Plus qu’une étape', links: ['https://site.example/auth/signup'] },
  { purchase: 'coaching', subject: 'Ta séance de coaching est confirmée', title: 'Merci, c’est tout bon !', links: ['https://cal.com/jeremiealcaraz/coaching-notion'] },
  { purchase: 'coaching', sessions: 5, subject: 'Ton carnet de coaching est confirmé', title: 'Merci, c’est tout bon !', links: ['https://cal.com/jeremiealcaraz/coaching-notion'], texts: ['Coaching Notion, 5 sessions', 'ta première date', 'un carnet de coaching'] },
  { purchase: 'template', subject: 'Ton template Notion est prêt', title: 'Merci, c’est tout bon !', links: ['https://notion.example/template'] },
]

describe.each(mails)('mail d’achat : $subject', ({ purchase, sessions, subject, title, links, texts = [] }) => {
  const data = { ...order, purchase, sessions, downloadUrl: 'https://notion.example/template' }

  test('montre la commande réelle et les bons liens, en HTML et en texte', async () => {
    const mail = await render(data)
    expect(mail.subject).toBe(subject)
    for (const body of [mail.html, mail.text].map(plain)) {
      expect(body).toContain('25,00 €')
      expect(body).toContain('27 décembre 2026') // 23 h 30 UTC : déjà le lendemain à Paris
      expect(body).toContain('#A1B2C3D4E5F6')
      for (const link of [...links, 'https://site.example/contact', 'https://site.example/mentions-legales']) {
        expect(body).toContain(link)
      }
      for (const text of texts) expect(body).toContain(text)
      expect(body).not.toMatch(/\b(vous|votre)\b/i)
    }
  })

  test('joint son image, et part quand même si elle manque', async () => {
    const { html, attachments } = await render(data)
    expect(attachments).toHaveLength(1)
    expect(html).toContain(`src="cid:${attachments[0].cid}"`)
    expect(html).toContain(`alt="${title}"`)
    expect(Buffer.from(attachments[0].content, 'base64').subarray(1, 4).toString()).toBe('PNG')

    const withoutImage = await renderPurchaseEmail(data, new URL('file:///absent/'))
    expect(withoutImage.attachments).toEqual([])
    expect(withoutImage.html).not.toContain('<img')
    expect(withoutImage.html).toContain(`${title}</h1>`)
  })
})

test.each([
  ['un achat sans mail dédié', undefined],
  ['un template sans lien', 'template'],
])('envoie un mail général, sans rien promettre, pour %s', async (_name, purchase) => {
  const mail = await render({ ...order, productName: 'Autre produit', purchase })
  expect(mail.subject).toBe('Merci pour ton achat')
  for (const body of [mail.html, mail.text]) {
    expect(body).toContain('Ton paiement est bien arrivé.')
    expect(body).toContain('Autre produit')
    expect(body).not.toMatch(/est prêt|Et maintenant/)
  }
})
