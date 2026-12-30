import { expect, test } from 'bun:test'
import { TransactionalEmailTemplateRenderer } from '../src/index.ts'
import { renderDeleteAccountEmail } from '../src/auth/DeleteAccountEmail.tsx'

const data = { confirmUrl: 'https://site.example/auth/delete-account?token=abc', siteUrl: 'https://site.example' }

test('le mail de suppression dit ce qui part, ce qui reste et combien de temps marche le lien', async () => {
  const mail = await new TransactionalEmailTemplateRenderer().render({ to: 'membre@example.test', template: 'delete_account', data })
  expect(mail.subject).toBe('Confirme la suppression de ton compte')
  for (const body of [mail.html, mail.text]) {
    for (const text of [data.confirmUrl, 'page publique', 'adresse de facturation', 'carte enregistrée pour payer', 'Love Coins', 'tes avis', 'ateliers à venir sont annulés', 'commentaires sans ton nom', 'Tes commandes et tes factures pour la comptabilité', '1 heure', 'https://site.example/contact']) {
      expect(body).toContain(text)
    }
    expect(body).not.toMatch(/\b(vous|votre)\b/i)
  }
  expect(mail.html).toContain(`src="cid:${mail.attachments[0].cid}"`)
})

test('part quand même si le dessin manque', async () => {
  const mail = await renderDeleteAccountEmail(data, new URL('file:///absent/'))
  expect(mail.attachments).toEqual([])
  expect(mail.html).toContain('Tu veux vraiment partir ?</h1>')
})
