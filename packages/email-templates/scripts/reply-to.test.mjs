import { expect, test } from 'bun:test'
import { TransactionalEmailTemplateRenderer } from '../src/index.ts'

const replyTo = async (email) => (await new TransactionalEmailTemplateRenderer().render({
  to: 'jeremie@example.test',
  template: 'contact_notification',
  data: { firstname: 'Léa', lastname: 'Martin', email, message: 'Bonjour' },
})).replyTo

test('répondre à un message du formulaire de contact écrit au visiteur', async () => {
  expect(await replyTo('lea.martin+site@example.test')).toBe('lea.martin+site@example.test')
})

test.each([
  'pas-une-adresse',
  'lea@example.test\r\nBcc: autre@example.test',
  'lea@example.test\n',
  'lea@example.test, autre@example.test',
  'Léa <lea@example.test>',
])('ignore une adresse de visiteur invalide : %j', async (email) => {
  expect(await replyTo(email)).toBeUndefined()
})
