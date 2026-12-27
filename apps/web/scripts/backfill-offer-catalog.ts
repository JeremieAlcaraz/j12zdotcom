/**
 * Backfill write-model `offer` + `offer_price_version` from shop markdown files.
 *
 * Usage (with secrets for Stripe placeholders):
 *   set -a; eval "$(sops -d _secrets/dev.enc.env)"; set +a
 *   pnpm --filter @jeremie/web exec bun scripts/backfill-offer-catalog.ts
 */

import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { createClient, closeClient } from '@jeremie/db'

type ShopFrontmatter = {
  title?: string
  description?: string
  type?: 'product' | 'service'
  price?: number
  priceType?: 'from' | 'quote'
  currency?: string
  isNew?: boolean
  cover?: string
  gallery?: string[]
  ctaLabel?: string
  ctaUrl?: string
  stripePriceId?: string
  themes?: string[]
  offerType?: string
  status?: string
  excerpt?: string
}

type ActiveVersionRow = {
  id: string | { tb?: string; id: string }
  offer_slug: string
  version: number
  price_cents: number
  currency: string
  stripe_price_id?: string | null
}

type MaxVersionRow = { version?: number }

type OfferRow = {
  id: string | { tb?: string; id: string }
  slug: string
  stripe_product_id?: string | null
}

const SHOP_DIR = new URL('../src/content/shop', import.meta.url).pathname

function collectMarkdownFiles(dir: string): string[] {
  const out: string[] = []
  for (const file of readdirSync(dir)) {
    const full = join(dir, file)
    if (statSync(full).isDirectory()) {
      out.push(...collectMarkdownFiles(full))
      continue
    }
    if (file.endsWith('.md') || file.endsWith('.mdx')) out.push(full)
  }
  return out
}

function slugFromPath(file: string): string {
  return file.replace(/\.(md|mdx)$/i, '').split('/').pop()!
}

function normalizeCurrency(raw: string | undefined): string {
  if (!raw) return 'eur'
  const c = raw.trim().toLowerCase()
  if (c === '€') return 'eur'
  return c
}

function resolveStripePriceId(raw: string | undefined): string | null {
  if (!raw) return null
  if (raw.startsWith('STRIPE_')) {
    return process.env[raw] ?? null
  }
  return raw
}

function ridToString(value: string | { tb?: string; id?: string }): string {
  if (typeof value === 'string') return value
  return String(value)
}

async function run() {
  const db = await createClient()
  const files = collectMarkdownFiles(SHOP_DIR)

  const summary = {
    scanned: files.length,
    offersUpserted: 0,
    versionsCreated: 0,
    versionsReused: 0,
    ticketVioletDetected: false,
    warnings: [] as string[],
  }

  for (const file of files) {
    const slug = slugFromPath(file)
    const { data } = matter(readFileSync(file, 'utf8'))
    const fm = data as ShopFrontmatter

    // Sur devis : ni prix public, ni version de prix active, sinon l'offre deviendrait achetable à 0 €.
    if (fm.priceType === 'quote') {
      summary.warnings.push(`[skip] ${slug}: quote-only offer`)
      continue
    }

    const title = fm.title?.trim()
    const offerKind = fm.type === 'service' ? 'service' : 'product'
    const priceCents = typeof fm.price === 'number' && Number.isFinite(fm.price)
      ? Math.max(0, Math.round(fm.price * 100))
      : 0
    const currency = normalizeCurrency(fm.currency)
    const stripePriceId = resolveStripePriceId(fm.stripePriceId)

    if (!title) {
      summary.warnings.push(`[skip] ${slug}: missing title`)
      continue
    }

    if (slug === 'ticket-violet') {
      summary.ticketVioletDetected = true
      if (priceCents !== 1500 || currency !== 'eur') {
        summary.warnings.push(`[ticket-violet] expected 1500/eur but got ${priceCents}/${currency}`)
      }
    }

    const offerRid = `offer:\`${slug}\``

    const [upsertRows] = await db.query<[OfferRow[]]>(
      `UPSERT ${offerRid} MERGE {
        slug: $slug,
        title: $title,
        offer_kind: $offerKind,
        offer_type: $offerType,
        themes: $themes,
        status: $status,
        price_cents: $priceCents,
        currency: $currency,
        description: $description,
        excerpt: $excerpt,
        cover: $cover,
        gallery: $gallery,
        cta_label: $ctaLabel,
        cta_url: $ctaUrl,
        is_new: $isNew,
        updated_at: time::now()
      }
      RETURN AFTER`,
      {
        slug,
        title,
        offerKind,
        offerType: fm.offerType ?? undefined,
        themes: fm.themes ?? [],
        status: fm.status ?? 'published',
        priceCents,
        currency,
        description: fm.description ?? undefined,
        excerpt: fm.excerpt ?? undefined,
        cover: fm.cover ?? undefined,
        gallery: fm.gallery ?? [],
        ctaLabel: fm.ctaLabel ?? undefined,
        ctaUrl: fm.ctaUrl ?? undefined,
        isNew: fm.isNew ?? false,
      },
    )

    const offer = upsertRows?.[0]
    if (!offer) {
      throw new Error(`Failed to upsert offer:${slug}`)
    }
    summary.offersUpserted += 1

    await db.query(
      `UPSERT content:\`${slug}\` MERGE {
        kind: 'offer',
        slug: $slug,
        title: $title,
        excerpt: $excerpt,
        themes: $themes,
        editorial_status: $editorialStatus,
        url: $url,
        image: $cover,
        offer_price_cents: $priceCents,
        offer_currency: $currency,
        offer_cta_label: $ctaLabel,
        offer_cta_url: $ctaUrl,
        source: 'shop_backfill',
        version: 2,
        updated_at: time::now(),
        synced_at: time::now()
      }`,
      {
        slug,
        title,
        excerpt: fm.excerpt ?? fm.description ?? undefined,
        themes: fm.themes ?? [],
        editorialStatus: fm.status === 'draft' ? 'draft' : 'published',
        url: `/shop/${slug}`,
        cover: fm.cover ?? undefined,
        priceCents,
        currency,
        ctaLabel: fm.ctaLabel ?? undefined,
        ctaUrl: fm.ctaUrl ?? undefined,
      },
    )

    const [activeRows] = await db.query<[ActiveVersionRow[]]>(
      `SELECT * FROM offer_price_version
       WHERE offer_slug = $slug AND is_active = true
       ORDER BY version DESC
       LIMIT 1`,
      { slug },
    )
    const active = activeRows?.[0]

    let activeVersionId: string | null = null

    const samePriceAsActive = active
      && active.price_cents === priceCents
      && active.currency === currency
      && ((active.stripe_price_id ?? null) === (stripePriceId ?? null) || !stripePriceId)

    if (samePriceAsActive) {
      activeVersionId = ridToString(active.id)
      summary.versionsReused += 1
    } else {
      const [maxRows] = await db.query<[MaxVersionRow[]]>(
        `SELECT version FROM offer_price_version
         WHERE offer_slug = $slug
         ORDER BY version DESC
         LIMIT 1`,
        { slug },
      )
      const nextVersion = (maxRows?.[0]?.version ?? 0) + 1

      await db.query(
        `BEGIN TRANSACTION;
         UPDATE offer_price_version
         SET is_active = false,
             status = 'retired',
             retired_at = time::now(),
             updated_at = time::now()
         WHERE offer_slug = $slug AND is_active = true;

         CREATE offer_price_version CONTENT {
           offer_slug: $slug,
           version: $version,
           price_cents: $priceCents,
           currency: $currency,
           stripe_price_id: $stripePriceId,
           idempotency_key: NONE,
           status: 'active',
           is_active: true,
           effective_at: time::now(),
           retired_at: NONE,
           source: 'backfill_shop_content',
           created_at: time::now(),
           updated_at: time::now()
         };
         COMMIT TRANSACTION;`,
        {
          slug,
          version: nextVersion,
          priceCents,
          currency,
          stripePriceId: stripePriceId ?? undefined,
        },
      )

      const [createdRows] = await db.query<[ActiveVersionRow[]]>(
        `SELECT * FROM offer_price_version
         WHERE offer_slug = $slug AND version = $version
         LIMIT 1`,
        { slug, version: nextVersion },
      )
      const created = createdRows?.[0]
      if (!created) {
        throw new Error(`Failed to create active price version for ${slug}`)
      }

      activeVersionId = ridToString(created.id)
      summary.versionsCreated += 1
    }

    await db.query(
      `UPDATE ${offerRid}
       SET active_price_version_id = <record<offer_price_version>>$activeVersionId,
           updated_at = time::now()`,
      { activeVersionId },
    )

    await db.query(
      `UPDATE content
       SET offer_price_cents = $priceCents,
           offer_currency = $currency,
           updated_at = time::now(),
           synced_at = time::now()
       WHERE kind = 'offer' AND slug = $slug`,
      { slug, priceCents, currency },
    )
  }

  console.log(JSON.stringify(summary, null, 2))
  await closeClient()
}

run().catch(async error => {
  console.error('[backfill-offer-catalog] failed:', error)
  await closeClient().catch(() => undefined)
  process.exit(1)
})
