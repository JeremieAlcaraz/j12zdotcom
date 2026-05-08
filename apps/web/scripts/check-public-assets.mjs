#!/usr/bin/env node

/**
 * Lightweight post-deploy integrity check for public Astro assets.
 *
 * Usage:
 *   BASE_URL=https://jeremiealcaraz.com pnpm --filter @jeremie/web check:public-assets
 *
 * Optional:
 *   PAGES=/,/shop,/contact TIMEOUT_MS=5000 node scripts/check-public-assets.mjs
 */

const DEFAULT_PAGES = ['/', '/shop', '/shop/formation-notion', '/blog', '/events', '/contact']
const DEFAULT_TIMEOUT_MS = 5000

const baseUrl = normalizeBaseUrl(process.env.BASE_URL ?? 'https://jeremiealcaraz.com')
const pages = (process.env.PAGES ?? DEFAULT_PAGES.join(','))
  .split(',')
  .map((page) => page.trim())
  .filter(Boolean)
const timeoutMs = Number.parseInt(process.env.TIMEOUT_MS ?? String(DEFAULT_TIMEOUT_MS), 10)

const failures = []
const seenAssets = new Set()

const log = (message) => console.log(message)
const fail = (message) => failures.push(message)

log(`Checking public assets for ${baseUrl}`)
log(`Pages: ${pages.join(', ')}`)

for (const page of pages) {
  const url = toUrl(page)
  const response = await request(url, { method: 'GET' })

  if (!response.ok) {
    fail(`${page}: expected 2xx HTML response, got ${response.status}`)
    continue
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('text/html')) {
    fail(`${page}: expected text/html, got ${contentType || '(missing content-type)'}`)
    continue
  }

  const html = await response.text()
  const assets = extractAstroAssets(html)
  log(`✓ ${page} (${assets.length} Astro assets referenced)`)

  for (const asset of assets) {
    seenAssets.add(asset)
  }
}

if (seenAssets.size === 0) {
  fail('no Astro JS/CSS assets were found; check BASE_URL, auth protection, or page list')
}

log(`Checking ${seenAssets.size} unique Astro JS/CSS assets`)

for (const asset of [...seenAssets].sort()) {
  const response = await request(toUrl(asset), { method: 'HEAD' })

  if (!response.ok) {
    fail(`${asset}: expected 200, got ${response.status}`)
    continue
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (asset.endsWith('.css') && !contentType.includes('text/css')) {
    fail(`${asset}: expected text/css, got ${contentType || '(missing content-type)'}`)
  }
  if (asset.endsWith('.js') && !isJavaScriptContentType(contentType)) {
    fail(`${asset}: expected JavaScript content-type, got ${contentType || '(missing content-type)'}`)
  }
  if (contentType.includes('text/html')) {
    fail(`${asset}: asset must not be served as text/html`)
  }
}

await checkMissingAstroAssetProbe()

if (failures.length > 0) {
  console.error('\nPublic asset integrity check failed:')
  for (const failure of failures) {
    console.error(`- ${failure}`)
  }
  process.exit(1)
}

log('\n✓ Public asset integrity check passed')

function normalizeBaseUrl(value) {
  return value.replace(/\/+$/, '')
}

function toUrl(path) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

function extractAstroAssets(html) {
  return [...html.matchAll(/["'(]((?:https?:\/\/[^"')]+)?\/_astro\/[^"')?#]+\.(?:js|css))(?:[?#][^"')]*)?["')]/g)]
    .map((match) => match[1])
    .map((asset) => asset.startsWith('http') ? new URL(asset).pathname : asset)
    .filter((asset, index, assets) => assets.indexOf(asset) === index)
}

function isJavaScriptContentType(contentType) {
  return [
    'text/javascript',
    'application/javascript',
    'application/x-javascript',
    'application/ecmascript',
    'text/ecmascript',
  ].some((allowed) => contentType.includes(allowed))
}

async function request(url, options) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetch(url, {
      redirect: 'follow',
      ...options,
      signal: controller.signal,
    })
  } catch (error) {
    fail(`${url}: request failed (${error instanceof Error ? error.message : String(error)})`)
    return new Response(null, { status: 599 })
  } finally {
    clearTimeout(timeout)
  }
}

async function checkMissingAstroAssetProbe() {
  const probePath = `/_astro/__missing-public-asset-probe-${Date.now()}.css`
  const response = await request(toUrl(probePath), { method: 'HEAD' })
  const contentType = response.headers.get('content-type') ?? ''
  const cacheControl = response.headers.get('cache-control') ?? ''

  if (response.status !== 404) {
    fail(`${probePath}: expected 404 for missing Astro asset, got ${response.status}`)
  }
  if (contentType.includes('text/html')) {
    fail(`${probePath}: missing Astro asset must not be served as text/html`)
  }
  if (!/no-store|no-cache|max-age=0/i.test(cacheControl)) {
    fail(`${probePath}: missing Astro asset must not be cacheable, got Cache-Control: ${cacheControl || '(missing)'}`)
  }

  log(`✓ missing asset probe (${response.status}, ${contentType || 'no content-type'}, ${cacheControl || 'no cache-control'})`)
}
