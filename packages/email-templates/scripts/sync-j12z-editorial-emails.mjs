import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { mimicontentExportDir } from '../../../scripts/mimicontent-export-source.mjs'

export const SUPPORTED_SCHEMA_VERSION = '1.0.0-internal-email'

// Resolved on use: importing this module must not touch Git.
const defaultSourceRoot = () =>
  resolve(process.env.J12Z_EDITORIAL_EMAIL_EXPORT_DIR ?? mimicontentExportDir('internal'))
const defaultOutputPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../src/generated/j12z-content/editorial-emails.ts'
)
const allowedTypes = new Set([
  'image',
  'apology-card',
  'heading',
  'paragraph',
  'fine-print',
  'resources',
  'cta',
  'event-card',
  'signature',
])
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const sha256 = /^[a-f0-9]{64}$/

export function fail(message) {
  throw new Error(`[sync:editorial-emails] ${message}`)
}

function nonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function safeHostname(hostname) {
  const unwrapped =
    hostname.startsWith('[') && hostname.endsWith(']') ? hostname.slice(1, -1) : hostname
  if (isIP(unwrapped)) return true
  if (hostname.length > 253) return false
  return hostname
    .split('.')
    .every(
      label =>
        label.length > 0 && label.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
    )
}

function https(value) {
  if (
    !nonEmptyString(value) ||
    [...value].some(character => /\s/.test(character) || character.charCodeAt(0) < 32) ||
    value.includes('\\')
  )
    return false
  try {
    const parsed = new URL(value)
    const authority = value.slice('https://'.length).split(/[/?#]/, 1)[0]
    return (
      parsed.protocol === 'https:' &&
      safeHostname(parsed.hostname) &&
      !authority.includes('%') &&
      parsed.username === '' &&
      parsed.password === ''
    )
  } catch {
    return false
  }
}

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map(key => [key, canonicalize(value[key])])
    )
  }
  return value
}

export function manifestSha256(manifest) {
  return createHash('sha256')
    .update(JSON.stringify(canonicalize(manifest)))
    .digest('hex')
}

function validateBlocks(manifest) {
  if (
    manifest.exportApproved !== true ||
    !nonEmptyString(manifest.subject) ||
    !nonEmptyString(manifest.preview) ||
    !Array.isArray(manifest.blocks) ||
    manifest.blocks.length === 0
  ) {
    fail(`invalid manifest ${typeof manifest.id === 'string' ? manifest.id : 'unknown'}`)
  }
  for (const block of manifest.blocks) {
    if (!block || typeof block !== 'object' || !allowedTypes.has(String(block.type)))
      fail(`unknown block type ${String(block?.type)}`)
    if (
      block.type === 'image' &&
      (!https(block.src) ||
        !https(block.url) ||
        !nonEmptyString(block.alt) ||
        ('variant' in block && !['hero', 'content'].includes(block.variant)))
    )
      fail('invalid image block')
    if (
      block.type === 'apology-card' &&
      (block.variant !== 'plain-left' ||
        !https(block.src) ||
        !nonEmptyString(block.alt) ||
        !nonEmptyString(block.title) ||
        !nonEmptyString(block.text) ||
        !nonEmptyString(block.detail) ||
        ('note' in block && !nonEmptyString(block.note)))
    )
      fail('invalid apology card')
    if (
      (block.type === 'heading' || block.type === 'paragraph' || block.type === 'fine-print') &&
      !nonEmptyString(block.text)
    )
      fail(`invalid ${block.type} block`)
    if (
      block.type === 'signature' &&
      (!Array.isArray(block.lines) ||
        block.lines.length === 0 ||
        block.lines.some(line => !nonEmptyString(line)))
    )
      fail('invalid signature block')
    if (block.type === 'cta' && (!nonEmptyString(block.label) || !https(block.url)))
      fail('invalid cta block')
    if (
      block.type === 'event-card' &&
      (!nonEmptyString(block.title) ||
        !nonEmptyString(block.meta) ||
        !nonEmptyString(block.label) ||
        !https(block.url) ||
        !https(block.imageUrl) ||
        !nonEmptyString(block.imageAlt))
    )
      fail('invalid event-card block')
    if (
      block.type === 'resources' &&
      (!Array.isArray(block.items) ||
        block.items.length === 0 ||
        block.items.some(
          item =>
            !item || typeof item !== 'object' || !nonEmptyString(item.label) || !https(item.url)
        ))
    )
      fail('invalid resources block')
  }
}

function validateEventManifest(manifest) {
  if (
    !manifest ||
    typeof manifest !== 'object' ||
    !nonEmptyString(manifest.id) ||
    !slug.test(manifest.id) ||
    !nonEmptyString(manifest.eventSlug) ||
    !slug.test(manifest.eventSlug)
  ) {
    fail(`invalid event manifest ${String(manifest?.id ?? 'unknown')}`)
  }
  if (
    manifest.target &&
    (manifest.target.kind !== 'event' || manifest.target.key !== manifest.eventSlug)
  )
    fail(`invalid event target ${manifest.id}`)
  validateBlocks(manifest)
}

function validateCampaignManifest(manifest, indexTarget) {
  if (
    !manifest ||
    typeof manifest !== 'object' ||
    !nonEmptyString(manifest.id) ||
    !slug.test(manifest.id) ||
    'eventSlug' in manifest
  ) {
    fail(`invalid campaign manifest ${String(manifest?.id ?? 'unknown')}`)
  }
  const target = manifest.target
  if (
    !target ||
    target.kind !== 'audience' ||
    !nonEmptyString(target.key) ||
    !slug.test(target.key)
  )
    fail(`invalid campaign target ${manifest.id}`)
  if (!indexTarget || indexTarget.kind !== target.kind || indexTarget.key !== target.key)
    fail(`campaign target mismatch ${manifest.id}`)
  validateBlocks(manifest)
}

function readJson(path, label) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    fail(
      `cannot read ${label} at ${path}: ${error instanceof Error ? error.message : String(error)}`
    )
  }
}

function validateIndexItem(item, folder, checksumRequired) {
  const checksumPresent = item && typeof item === 'object' && item.manifestSha256 !== undefined
  if (
    !item ||
    typeof item !== 'object' ||
    typeof item.id !== 'string' ||
    typeof item.file !== 'string' ||
    !slug.test(item.id) ||
    item.file !== `${folder}/${item.id}.json` ||
    (checksumPresent && !sha256.test(String(item.manifestSha256))) ||
    (checksumRequired && !checksumPresent)
  ) {
    fail(`unsafe ${folder} index item ${String(item?.id)}`)
  }
}

export function loadEditorialEmailExport(sourceRoot) {
  const indexPath = join(sourceRoot, 'index.json')
  if (!existsSync(indexPath)) fail(`missing ${indexPath}`)
  const index = readJson(indexPath, 'index')
  if (
    index.schemaVersion !== SUPPORTED_SCHEMA_VERSION ||
    !Array.isArray(index.emails) ||
    !Array.isArray(index.campaigns ?? [])
  ) {
    fail(
      `unsupported index schema ${String(index.schemaVersion ?? 'missing')}; expected ${SUPPORTED_SCHEMA_VERSION}`
    )
  }

  const registry = Object.create(null)
  const eventCampaignRegistry = Object.create(null)
  const campaignRegistry = Object.create(null)
  const ids = new Set()
  const revisionInput = { schemaVersion: index.schemaVersion, emails: [], campaigns: [] }

  for (const item of index.emails) {
    validateIndexItem(item, 'emails', false)
    if (ids.has(item.id)) fail(`duplicate index item ${item.id}`)
    ids.add(item.id)
    const record = readJson(join(sourceRoot, item.file), `record ${item.id}`)
    if (record.id !== item.id || record.manifest?.id !== item.id) fail(`ID mismatch for ${item.id}`)
    validateEventManifest(record.manifest)
    const checksum = manifestSha256(record.manifest)
    if (item.manifestSha256 && checksum !== item.manifestSha256)
      fail(`manifest checksum mismatch ${item.id}`)
    const eventTarget = item.target ?? { kind: 'event', key: record.manifest.eventSlug }
    if (eventTarget.kind !== 'event' || eventTarget.key !== record.manifest.eventSlug)
      fail(`event target mismatch ${item.id}`)
    registry[item.id] = record.manifest
    eventCampaignRegistry[item.id] = {
      manifestSha256: checksum,
      target: eventTarget,
    }
    revisionInput.emails.push({ ...record, manifestSha256: checksum, target: eventTarget })
  }

  for (const item of index.campaigns ?? []) {
    validateIndexItem(item, 'campaigns', true)
    if (ids.has(item.id)) fail(`duplicate index item ${item.id}`)
    ids.add(item.id)
    const record = readJson(join(sourceRoot, item.file), `campaign ${item.id}`)
    if (record.id !== item.id || record.manifest?.id !== item.id) fail(`ID mismatch for ${item.id}`)
    validateCampaignManifest(record.manifest, item.target)
    if (manifestSha256(record.manifest) !== item.manifestSha256)
      fail(`manifest checksum mismatch ${item.id}`)
    campaignRegistry[item.id] = {
      manifestSha256: item.manifestSha256,
      target: item.target,
      manifest: record.manifest,
    }
    revisionInput.campaigns.push({
      ...record,
      manifestSha256: item.manifestSha256,
      target: item.target,
    })
  }

  const sourceRevision = createHash('sha256').update(JSON.stringify(revisionInput)).digest('hex')

  return {
    registry,
    eventCampaignRegistry,
    campaignRegistry,
    schemaVersion: index.schemaVersion,
    sourceRevision,
  }
}

export function renderGeneratedModule({
  registry,
  eventCampaignRegistry,
  campaignRegistry,
  schemaVersion,
  sourceRevision,
}) {
  return [
    '// Generated from j12zcontent internal email export. Do not edit.',
    `// Source schema: ${schemaVersion}`,
    `// Source revision: sha256:${sourceRevision}`,
    `export const editorialEmailManifests = ${JSON.stringify(registry, null, 2)} as const`,
    `export const editorialEventCampaigns = ${JSON.stringify(eventCampaignRegistry, null, 2)} as const`,
    `export const editorialCampaigns = ${JSON.stringify(campaignRegistry, null, 2)} as const`,
    '',
  ].join('\n')
}

export function syncEditorialEmails({
  sourceRoot = defaultSourceRoot(),
  outputPath = defaultOutputPath,
  check = false,
} = {}) {
  const loaded = loadEditorialEmailExport(resolve(sourceRoot))
  const expected = renderGeneratedModule(loaded)
  const resolvedOutput = resolve(outputPath)
  const total = Object.keys(loaded.registry).length + Object.keys(loaded.campaignRegistry).length

  if (check) {
    if (!existsSync(resolvedOutput))
      fail(
        `missing generated mirror ${resolvedOutput}; run pnpm --filter @jeremie/email-templates sync:editorial-emails`
      )
    const current = readFileSync(resolvedOutput, 'utf8')
    if (current !== expected)
      fail(
        `generated mirror is stale: ${resolvedOutput}; run pnpm --filter @jeremie/email-templates sync:editorial-emails`
      )
    console.log(
      `[sync:editorial-emails] mirror is current (${total} manifest(s), sha256:${loaded.sourceRevision})`
    )
    return loaded
  }

  mkdirSync(dirname(resolvedOutput), { recursive: true })
  writeFileSync(resolvedOutput, expected)
  console.log(
    `[sync:editorial-emails] wrote ${total} manifest(s) to ${resolvedOutput} (sha256:${loaded.sourceRevision})`
  )
  return loaded
}

function parseArguments(args) {
  const options = { check: false, sourceRoot: undefined, outputPath: defaultOutputPath }
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index]
    if (argument === '--check') options.check = true
    else if (argument === '--source') options.sourceRoot = args[++index]
    else if (argument === '--output') options.outputPath = args[++index]
    else fail(`unknown argument ${argument}`)
    if (
      (argument === '--source' || argument === '--output') &&
      !options[argument === '--source' ? 'sourceRoot' : 'outputPath']
    )
      fail(`${argument} requires a path`)
  }
  return options
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null
if (invokedPath === fileURLToPath(import.meta.url))
  syncEditorialEmails(parseArguments(process.argv.slice(2)))
