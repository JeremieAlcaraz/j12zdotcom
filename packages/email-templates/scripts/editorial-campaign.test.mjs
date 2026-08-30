import assert from 'node:assert/strict'
import test from 'node:test'

import {
  getEditorialCampaignDefinition,
  renderEditorialCampaignEmail,
  renderEditorialEventEmail,
  TransactionalEmailTemplateRenderer,
} from '../src/index.ts'

test('audience campaigns expose canonical checksum and typed target', () => {
  const definition = getEditorialCampaignDefinition('tickets-roses-renouvellement-aout-2026')
  assert.equal(
    definition.manifestSha256,
    '673c97582974ab1c833a601b9bb411a30848afa91d03ff9da9887b49c78e7520'
  )
  assert.deepEqual(definition.target, { kind: 'audience', key: 'all-users' })
  assert.equal(definition.manifest.exportApproved, true)
})

test('audience campaigns personalize with a non-event footer', async () => {
  const rendered = await renderEditorialCampaignEmail({
    request: {
      campaignId: 'tickets-roses-renouvellement-aout-2026',
      firstName: 'Léa',
    },
  })

  assert.equal(rendered.subject, 'Tes 2 tickets roses sont bien disponibles 🌸')
  assert.match(rendered.text, /Chalut Léa !/)
  assert.match(rendered.html, /car vous avez un compte sur jeremiealcaraz.com/)
  assert.doesNotMatch(rendered.html, /inscrit·e à un événement/)
})

test('event manifests expose a typed durable campaign definition', () => {
  const definition = getEditorialCampaignDefinition(
    'second-cerveau-notion-leger-aout-2026-post-event'
  )
  assert.deepEqual(definition.target, {
    kind: 'event',
    key: 'second-cerveau-notion-version-legere-aout-2026',
  })
  assert.match(definition.manifestSha256, /^[a-f0-9]{64}$/)
  assert.equal(definition.manifest.exportApproved, true)
})

test('event emails render content images and affiliate disclosures accessibly', async () => {
  const rendered = await renderEditorialEventEmail({
    request: {
      editorialId: 'second-cerveau-notion-leger-aout-2026-post-event',
      firstName: 'Jérémie',
    },
  })

  assert.match(rendered.html, /mermaid\.ink\/img\/pako:/)
  assert.match(rendered.html, /Le chemin Capturer, Trier, Organiser, puis Agir\./)
  assert.match(rendered.html, /font-size:12px/)
  assert.match(rendered.html, /font-style:italic/)
  assert.match(rendered.text, /Ce lien Amazon est affilié/)
  assert.match(rendered.html, /Partager mon témoignage/)
})

test('event campaigns render through the existing event editorial renderer', async () => {
  const renderer = new TransactionalEmailTemplateRenderer()
  const rendered = await renderer.render({
    to: 'user@example.test',
    template: 'event_editorial',
    data: {
      editorialId: 'second-cerveau-notion-leger-aout-2026-post-event',
      firstName: 'Léa',
    },
  })
  assert.match(rendered.text, /Chalut Léa !/)
  assert.match(rendered.text, /replay/i)
})

test('audience campaigns render through the shared transactional renderer', async () => {
  const renderer = new TransactionalEmailTemplateRenderer()
  const rendered = await renderer.render({
    to: 'user@example.test',
    template: 'editorial_campaign',
    data: {
      campaignId: 'tickets-roses-renouvellement-aout-2026',
      firstName: null,
    },
  })
  assert.match(rendered.text, /Chalut !/)
})
