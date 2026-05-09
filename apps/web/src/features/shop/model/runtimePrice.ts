import { createClient } from '@jeremie/db'
import type { ShopProduct } from './types'

type ActiveOfferPriceRow = {
  offer_slug: string
  price_cents: number
  currency?: string | null
}

type PriceOverride = {
  priceValue: number
  currency: string
  price: string
}

const REQUIRED_DB_ENV = [
  'DATABASE_URL',
  'DATABASE_NAMESPACE',
  'DATABASE_NAME',
  'DATABASE_USER',
  'DATABASE_PASSWORD',
] as const

function getMissingDatabaseEnv(): string[] {
  return REQUIRED_DB_ENV.filter((key) => !process.env[key]?.trim())
}

function shouldSkipRuntimePriceOverrides(): boolean {
  const missing = getMissingDatabaseEnv()

  // Local/Astro builds often do not configure SurrealDB. In that expected case,
  // keep the shop on frontmatter prices without logging noisy DB fallback warnings.
  return missing.length === REQUIRED_DB_ENV.length
}

function assertCompleteRuntimePriceConfig(): void {
  const missing = getMissingDatabaseEnv()
  if (missing.length === 0) return

  throw new Error(`Incomplete shop runtime price DB config: missing ${missing.join(', ')}`)
}

function toDisplayCurrency(value?: string | null): string {
  const normalized = String(value ?? 'eur').trim().toLowerCase()
  if (normalized === 'eur') return '€'
  if (normalized === 'usd') return '$'
  return normalized.toUpperCase()
}

function formatDisplayPrice(priceValue: number, currency: string): string {
  if (priceValue === 0) return 'Gratuit'
  return `${Number.isInteger(priceValue) ? priceValue : priceValue.toFixed(2)} ${currency}`
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(label)), ms)
  })

  try {
    return await Promise.race([promise, timeoutPromise])
  } finally {
    if (timeoutId) clearTimeout(timeoutId)
  }
}

export async function loadActiveOfferPriceOverrides(): Promise<Record<string, PriceOverride>> {
  if (shouldSkipRuntimePriceOverrides()) return {}
  assertCompleteRuntimePriceConfig()

  const db = await withTimeout(createClient(), 1500, 'shop_price_client_timeout')

  try {
    const [rows] = await withTimeout(
      db.query<[ActiveOfferPriceRow[]]>(
        `SELECT offer_slug, price_cents, currency
       FROM offer_price_version
       WHERE is_active = true`,
      ),
      1500,
      'shop_price_query_timeout',
    )

    const overrides: Record<string, PriceOverride> = {}

    for (const row of rows ?? []) {
      const slug = String(row.offer_slug ?? '').trim()
      if (!slug) continue

      const priceValue = Math.max(0, Number(row.price_cents ?? 0)) / 100
      const currency = toDisplayCurrency(row.currency)

      overrides[slug] = {
        priceValue,
        currency,
        price: formatDisplayPrice(priceValue, currency),
      }
    }

    return overrides
  } finally {
    await db.close().catch(() => undefined)
  }
}

export function applyOfferPriceOverrides(
  products: ShopProduct[],
  overrides: Record<string, PriceOverride>,
): ShopProduct[] {
  return products.map(product => {
    const override = overrides[product.slug]
    if (!override) return product

    return {
      ...product,
      priceValue: override.priceValue,
      currency: override.currency,
      price: override.price,
    }
  })
}
