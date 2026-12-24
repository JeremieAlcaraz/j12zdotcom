/**
 * sync:content
 *
 * Synchronise les collections Astro (blog, shop, events) vers la table
 * `content` SurrealDB (read model cross-content).
 *
 * Le body MDX n'est jamais envoyé en DB — Astro reste source de vérité du rendu.
 *
 * Usage:
 *   pnpm --filter @jeremie/web sync:content             # sync réel
 *   pnpm --filter @jeremie/web sync:content -- --dry-run # log sans écrire
 */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import matter from 'gray-matter'
import { createClient, closeClient, makeSurrealContentRepository } from '@jeremie/db'
import type {
  UpsertContentInput,
  ContentKind,
  EditorialStatus,
  LifecycleStatus,
} from '@jeremie/domain'
import { ContentUpsertSchema } from '@jeremie/domain'
import { RECOMMENDATIONS } from '../src/content/recommendations.seed'
import {
  assertGeneratedEventProjectionSnapshot,
  resolveEventProjectionSource,
} from './content-projection-source'
import { pruneStaleEventProjections } from './event-projection-prune'
import { resolveEventMeetingPolicy } from './event-meeting-policy'

// ---------------------------------------------------------------------------
// Args
// ---------------------------------------------------------------------------

const DRY_RUN = process.argv.includes('--dry-run')

const MEET_HTTP_TIMEOUT_MS = Number.parseInt(process.env.MEET_HTTP_TIMEOUT_MS ?? '10000', 10)
const MEET_HTTP_MAX_RETRIES = Number.parseInt(process.env.MEET_HTTP_MAX_RETRIES ?? '2', 10)
const MEET_HTTP_BACKOFF_BASE_MS = Number.parseInt(process.env.MEET_HTTP_BACKOFF_BASE_MS ?? '300', 10)
const MEET_HTTP_BACKOFF_MAX_MS = Number.parseInt(process.env.MEET_HTTP_BACKOFF_MAX_MS ?? '5000', 10)
const MEET_STRICT_FAILURE = process.env.MEET_STRICT_FAILURE === 'true'

type MeetApiResponse = {
  success: boolean
  data?: {
    action?: 'created' | 'updated' | 'deleted' | 'skipped' | 'reused'
    meetingUrl?: string
    reason?: string
  }
  error?: string
}

function isRetryableMeetStatus(status: number): boolean {
  return status === 429 || status >= 500
}

function computeMeetBackoffDelayMs(attempt: number): number {
  const base = Math.min(MEET_HTTP_BACKOFF_BASE_MS * 2 ** Math.max(attempt - 1, 0), MEET_HTTP_BACKOFF_MAX_MS)
  const jitter = 0.8 + Math.random() * 0.4 // ±20%
  return Math.max(0, Math.round(base * jitter))
}

function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function callMeetApi(input: {
  coreBaseUrl: string
  slug: string
  method: 'POST' | 'DELETE' | 'PATCH'
  syncSecret: string
  timeoutMs: number
  pathSuffix?: '/meet' | '/meet/fallback'
  payload?: Record<string, unknown>
}): Promise<{ ok: boolean; status: number; body: MeetApiResponse | null; error?: string }> {
  const maxAttempts = Math.max(1, MEET_HTTP_MAX_RETRIES + 1)

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), input.timeoutMs)

    try {
      const pathSuffix = input.pathSuffix ?? '/meet'
      const endpoint = `${input.coreBaseUrl}/api/events/${input.slug}${pathSuffix}`
      const res = await fetch(endpoint, {
        method: input.method,
        headers: {
          'Content-Type': 'application/json',
          'x-calendar-sync-secret': input.syncSecret,
        },
        signal: controller.signal,
        body: input.payload ? JSON.stringify(input.payload) : undefined,
      })

      const body = await res.json().catch(() => null) as MeetApiResponse | null
      const ok = res.ok && !!body?.success
      if (ok) return { ok, status: res.status, body }

      const retryable = isRetryableMeetStatus(res.status)
      const canRetry = retryable && attempt < maxAttempts
      if (canRetry) {
        const delayMs = computeMeetBackoffDelayMs(attempt)
        console.warn('[meet:retry]', {
          slug: input.slug,
          method: input.method,
          attempt,
          maxAttempts,
          status: res.status,
          delayMs,
          reason: body?.error ?? 'retryable_status',
        })
        await wait(delayMs)
        continue
      }

      return { ok, status: res.status, body }
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      const canRetry = attempt < maxAttempts

      if (canRetry) {
        const delayMs = computeMeetBackoffDelayMs(attempt)
        console.warn('[meet:retry]', {
          slug: input.slug,
          method: input.method,
          attempt,
          maxAttempts,
          status: 0,
          delayMs,
          reason,
        })
        await wait(delayMs)
        continue
      }

      return { ok: false, status: 0, body: null, error: reason }
    } finally {
      clearTimeout(timeout)
    }
  }

  return { ok: false, status: 0, body: null, error: 'exhausted retries' }
}

// ---------------------------------------------------------------------------
// Enums canoniques (miroir de src/content/model.ts)
// ---------------------------------------------------------------------------

const THEMES = new Set([
  'notion', 'automatisation', 'ai', 'sante', 'prendre-soin',
  'productivite', 'creativite', 'numerique', 'organisation', 'freelance',
])

const LEGACY_MAP: Record<string, string> = {
  productivite: 'productivite', productivity: 'productivite',
  'bien-etre': 'prendre-soin', sante: 'sante', health: 'sante',
  organisation: 'organisation', organization: 'organisation',
  creativite: 'creativite', numerique: 'numerique', digital: 'numerique',
  automatisation: 'automatisation', automation: 'automatisation',
  'no-code': 'automatisation', ia: 'ai', notion: 'notion',
  freelance: 'freelance', social: 'prendre-soin',
  'bien etre': 'prendre-soin', intelligence: 'ai',
  'intelligence-artificielle': 'ai',
}

function toKebab(str: string): string {
  return str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-').trim()
}

function toThemes(raws: string[]): string[] {
  const result: string[] = []
  for (const raw of raws) {
    const k = toKebab(raw)
    if (THEMES.has(k)) result.push(k)
    else if (LEGACY_MAP[k]) result.push(LEGACY_MAP[k]!)
  }
  return [...new Set(result)]
}

function toExcerpt(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length <= max ? clean : clean.slice(0, max - 1) + '…'
}

function toDate(value: unknown): Date | undefined {
  if (!value) return undefined
  const d = value instanceof Date ? value : new Date(String(value))
  return Number.isNaN(d.getTime()) ? undefined : d
}

function toInt(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value)
  if (typeof value === 'string') {
    const n = Number.parseInt(value, 10)
    return Number.isNaN(n) ? undefined : n
  }
  return undefined
}

function parseReadingTimeMin(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.trunc(value))
  if (typeof value !== 'string') return undefined
  const match = value.match(/(\d+)/)
  if (!match) return undefined
  const n = Number.parseInt(match[1]!, 10)
  return Number.isNaN(n) ? undefined : Math.max(0, n)
}

function inferEditorialStatusFromDraft(draft?: boolean): EditorialStatus {
  return draft === true ? 'draft' : 'published'
}

function inferEventLifecycleStatus(input: {
  lifecycleStatus?: LifecycleStatus
  isPast?: boolean
  eventStartAt?: Date
}): LifecycleStatus | undefined {
  if (input.lifecycleStatus) return input.lifecycleStatus

  if (typeof input.isPast === 'boolean') {
    return input.isPast ? 'past' : 'upcoming'
  }

  if (input.eventStartAt) {
    return input.eventStartAt.getTime() < Date.now() ? 'past' : 'upcoming'
  }

  return undefined
}

function inferOfferLifecycleStatus(input: {
  lifecycleStatus?: LifecycleStatus
  editorialStatus: EditorialStatus
}): LifecycleStatus | undefined {
  if (input.lifecycleStatus) return input.lifecycleStatus
  return input.editorialStatus === 'published' ? 'active' : undefined
}


// ---------------------------------------------------------------------------
// Lecture des fichiers
// ---------------------------------------------------------------------------

const ROOT = new URL('../src/content', import.meta.url).pathname
const EVENT_SOURCE = resolveEventProjectionSource(ROOT, process.env.J12Z_CONTENT_MIRROR)

if (!existsSync(EVENT_SOURCE.dir)) {
  throw new Error(`Event content projection source does not exist: ${EVENT_SOURCE.dir}`)
}

function collectFiles(dir: string): string[] {
  const results: string[] = []
  for (const f of readdirSync(dir)) {
    const full = join(dir, f)
    if (statSync(full).isDirectory()) results.push(...collectFiles(full))
    else if (f.match(/\.(md|mdx)$/) && !f.startsWith('-')) results.push(full)
  }
  return results
}

const COLLECTIONS: Record<string, { dir: string; kind: ContentKind; urlBase: string }> = {
  articles: { dir: join(ROOT, 'blog'), kind: 'article', urlBase: '/blog' },
  offers: { dir: join(ROOT, 'shop'), kind: 'offer', urlBase: '/shop' },
  events: { dir: EVENT_SOURCE.dir, kind: 'event', urlBase: '/events' },
}

// ---------------------------------------------------------------------------
// Normalisation frontmatter → UpsertContentInput
// ---------------------------------------------------------------------------

function normalizeRecord(
  file: string,
  kind: ContentKind,
  urlBase: string,
): UpsertContentInput | null {
  const { data } = matter(readFileSync(file, 'utf8'))
  const slug = file.replace(/\.(md|mdx)$/, '').split('/').pop()
  if (!slug || slug.startsWith('-')) return null

  const title: string = data.title
  if (!title) return null

  let themes: string[] = []
  let excerpt: string | undefined
  let publishedAt: Date | undefined
  let editorialStatus: EditorialStatus | undefined
  let lifecycleStatus: LifecycleStatus | undefined
  let image: string | undefined
  let format: string | undefined
  let level: string | undefined
  let mode: string | undefined
  let articleLevel: string | undefined
  let articleReadingTimeMin: number | undefined
  let offerPriceCents: number | undefined
  let offerCurrency: string | undefined
  let offerCtaUrl: string | undefined
  let offerCtaLabel: string | undefined
  let eventStartAt: Date | undefined
  let eventEndAt: Date | undefined
  let eventLocation: string | undefined
  let eventCapacity: number | undefined
  let eventMeetingAccessType: 'open' | 'trusted' | 'restricted' | undefined
  let eventMeetingAutoRecord: boolean | undefined
  let eventMeetingAssistantEnabled: boolean | undefined
  let eventMeetingAssistantProvider: string | undefined

  if (kind === 'article') {
    themes = data.themes?.length ? data.themes : toThemes(
      Array.isArray(data.categories) ? data.categories : data.categories ? [data.categories] : []
    )
    editorialStatus = data.editorialStatus ?? inferEditorialStatusFromDraft(data.draft)
    lifecycleStatus = undefined
    excerpt = data.excerpt ?? (data.description ? toExcerpt(data.description) : undefined)
    publishedAt = data.publishedAt ? new Date(data.publishedAt)
      : data.date ? new Date(data.date) : undefined
    image = typeof data.image === 'string' ? data.image : data.image?.src
    format = data.format
    level = data.level
    articleLevel = data.level
    articleReadingTimeMin = parseReadingTimeMin(data.readingTime)
  }

  if (kind === 'offer') {
    themes = data.themes?.length ? data.themes : toThemes(
      Array.isArray(data.categories) ? data.categories : data.categories ? [data.categories] : []
    )
    const offerEditorialStatus = (data.editorialStatus ?? inferEditorialStatusFromDraft(data.draft)) as EditorialStatus
    editorialStatus = offerEditorialStatus
    lifecycleStatus = inferOfferLifecycleStatus({ lifecycleStatus: data.lifecycleStatus, editorialStatus: offerEditorialStatus })
    excerpt = data.excerpt ?? data.summary ?? (data.description ? toExcerpt(data.description) : undefined)
    image = data.cover
    if (data.priceType !== 'quote' && typeof data.price === 'number' && Number.isFinite(data.price)) {
      // Legacy `price` est saisi en unité monétaire (ex: EUR), on le normalise en cents.
      offerPriceCents = Math.max(0, Math.round(data.price * 100))
    }
    offerCurrency = typeof data.currency === 'string' ? data.currency : undefined
    offerCtaUrl = typeof data.ctaUrl === 'string' ? data.ctaUrl : undefined
    offerCtaLabel = typeof data.ctaLabel === 'string' ? data.ctaLabel : undefined
  }

  if (kind === 'event') {
    themes = data.themes?.length ? data.themes : toThemes(
      data.category ? [data.category] : []
    )
    eventStartAt = toDate(data.eventDate)
    editorialStatus = data.editorialStatus ?? inferEditorialStatusFromDraft(data.draft)
    lifecycleStatus = inferEventLifecycleStatus({
      lifecycleStatus: data.lifecycleStatus,
      isPast: data.isPast,
      eventStartAt,
    })
    excerpt = data.excerpt
    format = data.canonicalFormat ?? data.format
    mode = data.mode
    eventEndAt = toDate(data.eventEndDate)
    eventLocation = typeof data.location === 'string' ? data.location : undefined
    eventCapacity = toInt(data.attendeesCount)
    const meetingPolicy = resolveEventMeetingPolicy({
      mode,
      meeting: data.meeting,
    })
    eventMeetingAccessType = meetingPolicy.accessType
    eventMeetingAutoRecord = meetingPolicy.autoRecord
    eventMeetingAssistantEnabled = typeof data.meetingAssistant?.enabled === 'boolean'
      ? data.meetingAssistant.enabled
      : undefined
    eventMeetingAssistantProvider = typeof data.meetingAssistant?.provider === 'string'
      ? data.meetingAssistant.provider.trim().toLowerCase() || undefined
      : undefined
  }

  const raw: UpsertContentInput = {
    id: slug,
    slug,
    kind,
    title,
    excerpt,
    themes,
    editorialStatus,
    lifecycleStatus,
    format,
    level,
    mode,
    url: `${urlBase}/${slug}`,
    image,
    publishedAt,
    articleLevel,
    articleReadingTimeMin,
    offerPriceCents,
    offerCurrency,
    offerCtaUrl,
    offerCtaLabel,
    eventStartAt,
    eventEndAt,
    eventLocation,
    eventCapacity,
    eventMeetingProvider: undefined,
    eventMeetingUrl: undefined,
    eventCalendarEventId: undefined,
    eventMeetingFallbackUntil: undefined,
    eventMeetingAccessType,
    eventMeetingAutoRecord,
    eventMeetingAssistantEnabled,
    eventMeetingAssistantProvider,
    createdAt: new Date(),
    updatedAt: new Date(),
    source: 'astro',
    version: 2,
    meta: {},
  }

  const parsed = ContentUpsertSchema.parse(raw) as UpsertContentInput
  return parsed
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const SEP = '─'.repeat(60)

console.log('\n' + SEP)
console.log(`  sync:content${DRY_RUN ? ' [DRY-RUN]' : ''}`)
console.log(SEP + '\n')

const records: UpsertContentInput[] = []
const skipped: string[] = []
const incompleteCollections = new Set<string>()

console.log(
  `  event source: ${EVENT_SOURCE.usesGeneratedMirror ? `J12Z ${EVENT_SOURCE.mirror} mirror` : 'legacy content directory'} (${relative(ROOT, EVENT_SOURCE.dir)})`,
)

for (const [name, { dir, kind, urlBase }] of Object.entries(COLLECTIONS)) {
  const files = collectFiles(dir)

  if (name === 'events' && EVENT_SOURCE.usesGeneratedMirror) {
    const manifestPath = join(EVENT_SOURCE.dir, '..', 'manifest.json')
    if (!existsSync(manifestPath)) {
      throw new Error(`Generated event mirror manifest does not exist: ${manifestPath}`)
    }

    const allowEmptyEventMirror = process.env.CONTENT_SYNC_ALLOW_EMPTY_EVENT_MIRROR === '1'
      || process.env.CONTENT_SYNC_ALLOW_EMPTY_EVENT_MIRROR === 'true'
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as unknown
    assertGeneratedEventProjectionSnapshot(
      EVENT_SOURCE,
      manifest,
      files.length,
      allowEmptyEventMirror,
    )
  }

  for (const file of files) {
    try {
      const record = normalizeRecord(file, kind, urlBase)
      if (record) {
        records.push(record)
      } else {
        skipped.push(relative(ROOT, file))
        incompleteCollections.add(name)
      }
    } catch (err) {
      skipped.push(relative(ROOT, file))
      incompleteCollections.add(name)
      console.warn(`  ⚠️  invalide: ${relative(ROOT, file)} — ${err instanceof Error ? err.message : String(err)}`)
    }
  }
  console.log(`  ${name.padEnd(10)} ${files.length} fichiers`)
}

console.log(`\n  Total : ${records.length} records à synchroniser`)
if (skipped.length > 0) {
  console.log(`  Ignorés : ${skipped.length} (sans titre ou index)`)
  for (const f of skipped) console.log(`    · ${f}`)
}

if (DRY_RUN) {
  console.log('\n📋 Aperçu des records (dry-run)\n')
  for (const r of records) {
    console.log(`  [${r.kind}] ${r.id}`)
    console.log(`    title   : ${r.title}`)
    console.log(`    themes  : ${r.themes.join(', ') || '—'}`)
    console.log(`    editorial/lifecycle : ${r.editorialStatus ?? '—'} / ${r.lifecycleStatus ?? '—'}`)
    console.log(`    url     : ${r.url}`)
    if (r.excerpt) console.log(`    excerpt : ${r.excerpt.slice(0, 80)}…`)
    console.log()
  }

  console.log(`\n🔗 Aperçu des relations recommends (${RECOMMENDATIONS.length})\n`)
  for (const r of RECOMMENDATIONS) {
    console.log(`  content:${r.from} → content:${r.to}`)
    console.log(`    weight  : ${r.weight}  curated: ${r.curated}`)
    if (r.why) console.log(`    why     : ${r.why}`)
    console.log()
  }

  console.log(SEP)
  console.log('  Dry-run — aucune écriture en DB')
  console.log(SEP + '\n')
  process.exit(0)
}

// Sync réel
console.log('\n⬆️  Connexion à SurrealDB...\n')

try {
  const db = await createClient()
  const repo = makeSurrealContentRepository(db)

  let synced = 0
  let errors = 0

  // ── Meet auto-generation config ──────────────────────────────────────────
  const CALENDAR_ENABLED = process.env.CALENDAR_ENABLED === 'true' || process.env.CALENDAR_ENABLED === '1'
  const CONTENT_SYNC_MEET_ENABLED =
    process.env.CONTENT_SYNC_MEET_ENABLED === 'true' || process.env.CONTENT_SYNC_MEET_ENABLED === '1'
  const CALENDAR_SYNC_SECRET = process.env.CALENDAR_SYNC_SECRET?.trim()
  const CORE_INTERNAL_URL = (process.env.CORE_INTERNAL_BASE_URL ?? 'http://127.0.0.1:3000').replace(/\/+$/, '')
  // Content projection must never write to Calendar implicitly. In particular,
  // DEV and PROD may share OAuth credentials while owning independent DB state.
  const canAutoMeet = CONTENT_SYNC_MEET_ENABLED && CALENDAR_ENABLED && !!CALENDAR_SYNC_SECRET && !DRY_RUN

  if (canAutoMeet) {
    console.log(`  📅 Meet auto-generation enabled (timeout=${MEET_HTTP_TIMEOUT_MS}ms, retries=${MEET_HTTP_MAX_RETRIES}, backoff=${MEET_HTTP_BACKOFF_BASE_MS}-${MEET_HTTP_BACKOFF_MAX_MS}ms, strict=${MEET_STRICT_FAILURE ? 'on' : 'off'})`)
  }

  let meetCreated = 0
  let meetUpdated = 0
  let meetDeleted = 0
  let meetSkipped = 0
  let meetFailed = 0

  for (const record of records) {
    try {
      // 1. Upsert du record en DB
      const upserted = await repo.upsert(record)
      console.log(`  ✅ ${record.kind}:${record.id}`)
      synced++

      // 2. Lifecycle Meet automation pour les events
      if (canAutoMeet && record.kind === 'event') {
        const isMeetingEligible =
          record.mode === 'en-ligne'
          && !!record.eventStartAt
          && record.editorialStatus === 'published'
          && record.lifecycleStatus === 'upcoming'

        const currentMeetingUrl = upserted.eventMeetingUrl
        let hasMeetingData = !!(upserted.eventMeetingUrl || upserted.eventCalendarEventId)
        const hasRequestedAutomation =
          record.eventMeetingAccessType !== undefined
          || record.eventMeetingAutoRecord !== undefined

        const hasManualFallback = upserted.eventMeetingProvider === 'manual' && !!upserted.eventMeetingUrl
        const fallbackUntilTs = upserted.eventMeetingFallbackUntil?.getTime()
        const fallbackExpired = typeof fallbackUntilTs === 'number' && Number.isFinite(fallbackUntilTs)
          ? Date.now() > fallbackUntilTs
          : false

        if (hasManualFallback && !fallbackExpired) {
          meetSkipped++
          console.log(`  [meet:skipped] ${record.id} (manual_fallback_active)`)
          continue
        }

        if (hasManualFallback && fallbackExpired) {
          const clearFallback = await callMeetApi({
            coreBaseUrl: CORE_INTERNAL_URL,
            slug: record.id,
            method: 'PATCH',
            pathSuffix: '/meet/fallback',
            syncSecret: CALENDAR_SYNC_SECRET!,
            timeoutMs: MEET_HTTP_TIMEOUT_MS,
            payload: { meetingUrl: null, reason: 'fallback_auto_expired' },
          })

          if (!clearFallback.ok) {
            meetFailed++
            console.warn(`  [meet:failed] ${record.id} fallback-expiry-clear (status=${clearFallback.status || 'timeout'}) ${clearFallback.body?.error ?? clearFallback.error ?? 'unknown error'}`)
            continue
          }

          meetSkipped++
          console.log(`  [meet:skipped] ${record.id} (fallback_expired_cleared)`)
          hasMeetingData = !!upserted.eventCalendarEventId
        }

        if (isMeetingEligible && (!currentMeetingUrl || hasRequestedAutomation)) {
          const result = await callMeetApi({
            coreBaseUrl: CORE_INTERNAL_URL,
            slug: record.id,
            method: 'POST',
            syncSecret: CALENDAR_SYNC_SECRET!,
            timeoutMs: MEET_HTTP_TIMEOUT_MS,
            payload: { mode: 'ensure' },
          })

          if (result.ok) {
            const action = result.body?.data?.action ?? 'created'
            if (action === 'updated') {
              meetUpdated++
              console.log(`  [meet:updated] ${record.id} -> ${result.body?.data?.meetingUrl ?? 'n/a'}`)
            } else if (action === 'reused') {
              meetSkipped++
              console.log(`  [meet:skipped] ${record.id} (reused_existing_meeting_and_automations_ensured) -> ${result.body?.data?.meetingUrl ?? 'n/a'}`)
            } else {
              meetCreated++
              console.log(`  [meet:created] ${record.id} -> ${result.body?.data?.meetingUrl ?? 'n/a'}`)
            }
          } else {
            meetFailed++
            console.warn(`  [meet:failed] ${record.id} create/update (status=${result.status || 'timeout'}) ${result.body?.error ?? result.error ?? 'unknown error'}`)
          }
        }

        if (!isMeetingEligible && hasMeetingData) {
          const result = await callMeetApi({
            coreBaseUrl: CORE_INTERNAL_URL,
            slug: record.id,
            method: 'DELETE',
            syncSecret: CALENDAR_SYNC_SECRET!,
            timeoutMs: MEET_HTTP_TIMEOUT_MS,
          })

          if (result.ok) {
            const action = result.body?.data?.action ?? 'deleted'
            if (action === 'skipped') {
              meetSkipped++
              console.log(`  [meet:skipped] ${record.id} (${result.body?.data?.reason ?? 'no reason'})`)
            } else {
              meetDeleted++
              console.log(`  [meet:deleted] ${record.id}`)
            }
          } else {
            meetFailed++
            console.warn(`  [meet:failed] ${record.id} delete (status=${result.status || 'timeout'}) ${result.body?.error ?? result.error ?? 'unknown error'}`)
          }
        }
      }
    } catch (err) {
      console.error(`  ❌ ${record.kind}:${record.id} — ${err instanceof Error ? err.message : String(err)}`)
      errors++
    }
  }

  // A selected generated mirror is authoritative for event editorial records.
  // Prune only after a complete parse so one malformed file can never delete
  // the last known-good projection for that event.
  let eventsPruned = 0
  let eventPruneErrors = 0

  if (EVENT_SOURCE.usesGeneratedMirror) {
    if (incompleteCollections.has('events')) {
      console.warn('  ⚠️  Event pruning skipped because the selected mirror contains invalid records')
    } else {
      const selectedEventIds = records
        .filter(record => record.kind === 'event')
        .map(record => record.id)
      const projectedEvents = await repo.findBySourceAndKind('astro', 'event')
      const pruneResult = await pruneStaleEventProjections({
        projectedEvents,
        selectedEventIds,
        removeProjection: eventId => repo.remove(eventId),
        reconcileMeeting: canAutoMeet
          ? async eventId => {
              const result = await callMeetApi({
                coreBaseUrl: CORE_INTERNAL_URL,
                slug: eventId,
                method: 'DELETE',
                syncSecret: CALENDAR_SYNC_SECRET!,
                timeoutMs: MEET_HTTP_TIMEOUT_MS,
              })

              if (!result.ok) {
                meetFailed++
                return {
                  ok: false,
                  error: result.body?.error ?? result.error ?? `status ${result.status || 'timeout'}`,
                }
              }

              if (result.body?.data?.action === 'skipped') meetSkipped++
              else meetDeleted++
              return { ok: true }
            }
          : undefined,
      })

      for (const eventId of pruneResult.deleted) {
        console.log(`  🗑️  event:${eventId} (absent from ${EVENT_SOURCE.mirror} mirror)`)
        eventsPruned++
      }
      for (const failure of pruneResult.failed) {
        console.error(`  ❌ event:${failure.id} prune ${failure.stage} — ${failure.error}`)
        eventPruneErrors++
      }
    }
  }

  // ── Seed des relations recommends ────────────────────────────────────────
  const skipRecommendations = process.env.CONTENT_SYNC_SKIP_RECOMMENDATIONS === 'true' || process.env.CONTENT_SYNC_SKIP_RECOMMENDATIONS === '1'

  let edgesSynced = 0
  let edgesSkipped = 0
  let edgesErrors = 0

  if (skipRecommendations) {
    console.log('\n🔗 Seed des relations recommends ignoré (CONTENT_SYNC_SKIP_RECOMMENDATIONS=1)\n')
  } else {
    console.log('\n🔗 Seed des relations recommends...\n')

    for (const r of RECOMMENDATIONS) {
      const from = `content:\`${r.from}\``
      const to   = `content:\`${r.to}\``
      try {
        // Vérifie si l'edge existe déjà pour éviter les doublons
        const existing = await db.query<any[][]>(
          `SELECT id FROM recommends WHERE in = ${from} AND out = ${to} AND curated = true`
        )
        if (existing?.[0]?.length) {
          console.log(`  ⏭  ${r.from} → ${r.to} (déjà existant)`)
          edgesSkipped++
          continue
        }
        await db.query(
          `RELATE ${from}->recommends->${to} SET weight=$weight, curated=$curated, why=$why, created_at=time::now()`,
          { weight: r.weight, curated: r.curated, why: r.why ?? null }
        )
        console.log(`  ✅ ${r.from} → ${r.to}`)
        edgesSynced++
      } catch (err) {
        console.error(`  ❌ ${r.from} → ${r.to} — ${err instanceof Error ? err.message : String(err)}`)
        edgesErrors++
      }
    }
  }

  const requireEventContent = process.env.CONTENT_SYNC_REQUIRE_EVENTS === 'true' || process.env.CONTENT_SYNC_REQUIRE_EVENTS === '1'
  const requiredEventSlugs = (process.env.CONTENT_SYNC_REQUIRED_EVENT_SLUGS ?? '')
    .split(',')
    .map(slug => slug.trim())
    .filter(Boolean)

  let verificationErrors = 0

  if (requireEventContent) {
    const eventCountResult = await db.query<Array<Array<{ total?: number }>>>(
      'SELECT count() AS total FROM content WHERE kind = "event" GROUP ALL'
    )
    const totalEvents = eventCountResult?.[0]?.[0]?.total ?? 0
    console.log(`  🔎 Verification: content events=${totalEvents}`)

    if (totalEvents <= 0) {
      console.error('  ❌ Verification failed: no event records found in content')
      verificationErrors++
    }
  }

  for (const slug of requiredEventSlugs) {
    const requiredEventResult = await db.query<Array<Array<{ id?: unknown; event_start_at?: unknown }>>>(
      'SELECT id, event_start_at FROM content WHERE kind = "event" AND slug = $slug LIMIT 1',
      { slug },
    )
    const requiredEvent = requiredEventResult?.[0]?.[0]

    if (!requiredEvent) {
      console.error(`  ❌ Verification failed: missing required event content ${slug}`)
      verificationErrors++
      continue
    }

    if (!requiredEvent.event_start_at) {
      console.error(`  ❌ Verification failed: required event ${slug} has no event_start_at`)
      verificationErrors++
      continue
    }

    console.log(`  🔎 Verification: required event ${slug} ok`)
  }

  await closeClient()

  console.log('\n' + SEP)
  console.log(`  Sync terminé : ${synced} records ok, ${errors} erreurs`)
  console.log(`  Event prune  : deleted=${eventsPruned}, failed=${eventPruneErrors}`)
  console.log(`  Meet ops     : created=${meetCreated}, updated=${meetUpdated}, deleted=${meetDeleted}, skipped=${meetSkipped}, failed=${meetFailed}`)
  console.log(`  Relations    : ${edgesSynced} créées, ${edgesSkipped} ignorées, ${edgesErrors} erreurs`)
  console.log(SEP + '\n')

  const shouldFail = errors > 0 || eventPruneErrors > 0 || edgesErrors > 0 || verificationErrors > 0 || (MEET_STRICT_FAILURE && meetFailed > 0)
  process.exit(shouldFail ? 1 : 0)
} catch (err) {
  console.error('\n❌ Erreur de connexion SurrealDB :', err)
  console.log('   Vérifie que la DB est démarrée : just db-start\n')
  process.exit(1)
}
