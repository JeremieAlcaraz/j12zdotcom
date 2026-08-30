import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import {
  loadEditorialEmailExport,
  manifestSha256,
  renderGeneratedModule,
  syncEditorialEmails,
} from './sync-j12z-editorial-emails.mjs'

const fixtures = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures/editorial-emails')

function temporaryFixture() {
  const root = mkdtempSync(join(tmpdir(), 'j12z-editorial-emails-'))
  const sourceRoot = join(root, 'source')
  cpSync(fixtures, sourceRoot, { recursive: true })
  return {
    root,
    sourceRoot,
    outputPath: join(root, 'generated', 'editorial-emails.ts'),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  }
}

function readRecord(sourceRoot) {
  const path = join(sourceRoot, 'emails/example-event-post-event.json')
  return { path, record: JSON.parse(readFileSync(path, 'utf8')) }
}

test('fixture generation is deterministic and records source metadata', () => {
  const first = loadEditorialEmailExport(fixtures)
  const second = loadEditorialEmailExport(fixtures)
  const firstOutput = renderGeneratedModule(first)
  const secondOutput = renderGeneratedModule(second)

  assert.equal(firstOutput, secondOutput)
  assert.match(first.sourceRevision, /^[a-f0-9]{64}$/)
  assert.match(firstOutput, /Source schema: 1\.0\.0-internal-email/)
  assert.match(firstOutput, new RegExp(`Source revision: sha256:${first.sourceRevision}`))
  assert.deepEqual(Object.keys(first.registry), ['example-event-post-event'])
  assert.deepEqual(Object.keys(first.eventCampaignRegistry), ['example-event-post-event'])
  assert.deepEqual(first.eventCampaignRegistry['example-event-post-event'].target, {
    kind: 'event',
    key: 'example-event',
  })
  assert.match(
    first.eventCampaignRegistry['example-event-post-event'].manifestSha256,
    /^[a-f0-9]{64}$/
  )
  assert.deepEqual(Object.keys(first.campaignRegistry), ['example-audience-campaign'])
  assert.deepEqual(first.campaignRegistry['example-audience-campaign'].target, {
    kind: 'audience',
    key: 'all-users',
  })
})

test('check mode accepts a current mirror without rewriting it', () => {
  const fixture = temporaryFixture()
  try {
    syncEditorialEmails({ sourceRoot: fixture.sourceRoot, outputPath: fixture.outputPath })
    const before = readFileSync(fixture.outputPath, 'utf8')

    const result = syncEditorialEmails({
      sourceRoot: fixture.sourceRoot,
      outputPath: fixture.outputPath,
      check: true,
    })

    assert.equal(readFileSync(fixture.outputPath, 'utf8'), before)
    assert.match(before, new RegExp(`sha256:${result.sourceRevision}`))
  } finally {
    fixture.cleanup()
  }
})

test('check mode rejects stale output and does not repair it', () => {
  const fixture = temporaryFixture()
  try {
    syncEditorialEmails({ sourceRoot: fixture.sourceRoot, outputPath: fixture.outputPath })
    writeFileSync(fixture.outputPath, '// stale mirror\n', 'utf8')

    assert.throws(
      () =>
        syncEditorialEmails({
          sourceRoot: fixture.sourceRoot,
          outputPath: fixture.outputPath,
          check: true,
        }),
      /generated mirror is stale/
    )
    assert.equal(readFileSync(fixture.outputPath, 'utf8'), '// stale mirror\n')
  } finally {
    fixture.cleanup()
  }
})

test('unsupported source schemas fail explicitly', () => {
  const fixture = temporaryFixture()
  try {
    const indexPath = join(fixture.sourceRoot, 'index.json')
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    index.schemaVersion = '2.0.0-unknown'
    writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`)

    assert.throws(
      () => loadEditorialEmailExport(fixture.sourceRoot),
      /unsupported index schema 2\.0\.0-unknown/
    )
  } finally {
    fixture.cleanup()
  }
})

test('legacy event index items remain supported without an explicit checksum', () => {
  const fixture = temporaryFixture()
  try {
    const indexPath = join(fixture.sourceRoot, 'index.json')
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    delete index.emails[0].manifestSha256
    writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`)

    const loaded = loadEditorialEmailExport(fixture.sourceRoot)
    assert.deepEqual(Object.keys(loaded.registry), ['example-event-post-event'])
    assert.deepEqual(loaded.eventCampaignRegistry['example-event-post-event'].target, {
      kind: 'event',
      key: 'example-event',
    })
  } finally {
    fixture.cleanup()
  }
})

test('unsafe index values and malformed manifest fields are rejected', () => {
  const fixture = temporaryFixture()
  try {
    const indexPath = join(fixture.sourceRoot, 'index.json')
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    index.emails[0].id = 123
    index.emails[0].file = 'emails/123.json'
    writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`)
    assert.throws(
      () => loadEditorialEmailExport(fixture.sourceRoot),
      /unsafe emails index item 123/
    )

    cpSync(fixtures, fixture.sourceRoot, { recursive: true, force: true })
    const { path, record } = readRecord(fixture.sourceRoot)
    record.manifest.subject = 123
    writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`)
    assert.throws(
      () => loadEditorialEmailExport(fixture.sourceRoot),
      /invalid manifest example-event-post-event/
    )
  } finally {
    fixture.cleanup()
  }
})

test('consumer validation matches required canonical manifest and block fields', () => {
  const cases = [
    [
      'empty event slug',
      record => {
        record.manifest.eventSlug = ''
      },
    ],
    [
      'empty subject',
      record => {
        record.manifest.subject = ' '
      },
    ],
    [
      'image alt',
      record => {
        record.manifest.blocks[0].alt = 42
      },
    ],
    [
      'paragraph text',
      record => {
        record.manifest.blocks[1].text = ''
      },
    ],
    [
      'heading text',
      record => {
        record.manifest.blocks[2].text = null
      },
    ],
    [
      'resource label',
      record => {
        record.manifest.blocks[3].items[0].label = ''
      },
    ],
    [
      'apology note',
      record => {
        record.manifest.blocks[4].note = ''
      },
    ],
    [
      'CTA label',
      record => {
        record.manifest.blocks[5].label = ''
      },
    ],
    [
      'credentialed URL',
      record => {
        record.manifest.blocks[5].url = 'https://user:password@example.com/testimonial'
      },
    ],
    [
      'event metadata',
      record => {
        record.manifest.blocks[6].meta = ''
      },
    ],
    [
      'signature line',
      record => {
        record.manifest.blocks[7].lines = [null]
      },
    ],
  ]

  for (const [name, mutate] of cases) {
    const fixture = temporaryFixture()
    try {
      const { path, record } = readRecord(fixture.sourceRoot)
      mutate(record)
      writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`)
      assert.throws(
        () => loadEditorialEmailExport(fixture.sourceRoot),
        /invalid/,
        `expected ${name} to be rejected`
      )
    } finally {
      fixture.cleanup()
    }
  }
})

test('content or block-order changes produce a different source revision', () => {
  const fixture = temporaryFixture()
  try {
    const original = loadEditorialEmailExport(fixture.sourceRoot)
    const { path, record } = readRecord(fixture.sourceRoot)
    record.manifest.blocks.reverse()
    writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`)
    const indexPath = join(fixture.sourceRoot, 'index.json')
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    index.emails[0].manifestSha256 = manifestSha256(record.manifest)
    writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`)

    const changed = loadEditorialEmailExport(fixture.sourceRoot)
    assert.notEqual(changed.sourceRevision, original.sourceRevision)
    assert.deepEqual(
      changed.registry['example-event-post-event'].blocks.map(block => block.type),
      [
        'signature',
        'event-card',
        'cta',
        'apology-card',
        'resources',
        'heading',
        'paragraph',
        'image',
      ]
    )
  } finally {
    fixture.cleanup()
  }
})

test('campaign checksums and typed audience targets are enforced', () => {
  const fixture = temporaryFixture()
  try {
    const indexPath = join(fixture.sourceRoot, 'index.json')
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    index.campaigns[0].target.key = 'another-audience'
    writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`)
    assert.throws(() => loadEditorialEmailExport(fixture.sourceRoot), /campaign target mismatch/)

    cpSync(fixtures, fixture.sourceRoot, { recursive: true, force: true })
    const campaignPath = join(fixture.sourceRoot, 'campaigns/example-audience-campaign.json')
    const campaign = JSON.parse(readFileSync(campaignPath, 'utf8'))
    campaign.manifest.subject = 'Changed without checksum'
    writeFileSync(campaignPath, `${JSON.stringify(campaign, null, 2)}\n`)
    assert.throws(() => loadEditorialEmailExport(fixture.sourceRoot), /manifest checksum mismatch/)
  } finally {
    fixture.cleanup()
  }
})
