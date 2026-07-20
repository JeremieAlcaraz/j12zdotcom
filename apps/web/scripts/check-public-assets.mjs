#!/usr/bin/env node

/**
 * Lightweight post-deploy integrity check for public Astro assets and event covers.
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
const seenEventCovers = new Set()
const seenEditorialAssets = new Set()
let blogPageChecked = false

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
  const eventCovers = extractEventCovers(html)
  const editorialAssets = extractEditorialAssets(html)
  if (page === '/blog' || page.startsWith('/blog/')) blogPageChecked = true
  if (html.includes('https://host.tailnet.example')) {
    fail(`${page}: contains a tailnet-only J12Z media URL`)
  }
  log(`✓ ${page} (${assets.length} Astro assets, ${eventCovers.length} event covers, ${editorialAssets.length} editorial assets referenced)`)

  for (const asset of assets) {
    seenAssets.add(asset)
  }
  for (const cover of eventCovers) {
    seenEventCovers.add(cover)
  }
  for (const asset of editorialAssets) {
    seenEditorialAssets.add(asset)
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

await checkEventCovers()
await checkEditorialAssets()
await checkMissingAstroAssetProbe()
await checkMissingEventCoverProbe()
await checkMissingEditorialAssetProbe()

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

function extractEditorialAssets(html) {
  return [...html.matchAll(/https:\/\/assets\.jeremiealcaraz\.com\/[^"'<>\s),&]+\.(?:avif|gif|jpe?g|png|svg|webp)(?:\?[^"'<>\s),&]+)?/gi)]
    .map((match) => match[0])
    .filter((asset, index, assets) => assets.indexOf(asset) === index)
}

function extractEventCovers(html) {
  return [...html.matchAll(/((?:https?:\/\/[^"'<>\s),&]+)?\/covers\/events\/[^"'<>\s),&]+\.(?:avif|gif|jpe?g|png|svg|webp)(?:\?[^"'<>\s),&]+)?)/gi)]
    .map((match) => match[1])
    .map((asset) => {
      if (!asset.startsWith('http')) return asset
      const url = new URL(asset)
      return `${url.pathname}${url.search}`
    })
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

function isImageContentType(contentType) {
  return contentType.toLowerCase().startsWith('image/')
}

function cacheControlForbidsStorage(cacheControl) {
  return /(?:^|,\s*)no-store(?:\s*,|$)/i.test(cacheControl)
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

async function checkEditorialAssets() {
  if (seenEditorialAssets.size === 0) {
    if (blogPageChecked) fail('no canonical assets.jeremiealcaraz.com media references were found on blog pages')
    else log('Skipping editorial asset checks (no blog page selected)')
    return
  }

  log(`Checking ${seenEditorialAssets.size} unique editorial assets`)

  for (const asset of [...seenEditorialAssets].sort()) {
    const response = await request(asset, { method: 'HEAD' })
    const contentType = response.headers.get('content-type') ?? ''

    if (!response.ok) {
      fail(`${asset}: expected 200 editorial asset response, got ${response.status}`)
      continue
    }
    if (!isImageContentType(contentType)) {
      fail(`${asset}: expected image/* content-type, got ${contentType || '(missing content-type)'}`)
    }
    if (contentType.includes('text/html')) {
      fail(`${asset}: editorial asset must not be served as text/html`)
    }
  }
}

async function checkEventCovers() {
  if (seenEventCovers.size === 0) {
    log('Skipping event cover checks (no /covers/events/* references found in selected pages)')
    return
  }

  log(`Checking ${seenEventCovers.size} unique event covers`)

  for (const cover of [...seenEventCovers].sort()) {
    const response = await request(toUrl(cover), { method: 'HEAD' })
    const contentType = response.headers.get('content-type') ?? ''
    const cacheControl = response.headers.get('cache-control') ?? ''

    if (!response.ok) {
      fail(`${cover}: expected 200 event cover response, got ${response.status}`)
      continue
    }
    if (!isImageContentType(contentType)) {
      fail(`${cover}: expected image/* content-type, got ${contentType || '(missing content-type)'}`)
    }
    if (contentType.includes('text/html')) {
      fail(`${cover}: event cover must not be served as text/html`)
    }
    if (!cacheControlForbidsStorage(cacheControl)) {
      fail(`${cover}: mutable event cover must not be stored by shared/browser caches, got Cache-Control: ${cacheControl || '(missing)'}`)
    }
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

async function checkMissingEditorialAssetProbe() {
  const probeUrl = `https://assets.jeremiealcaraz.com/__missing-public-editorial-probe-${Date.now()}.webp`
  const response = await request(probeUrl, { method: 'HEAD' })
  const contentType = response.headers.get('content-type') ?? ''
  const cacheControl = response.headers.get('cache-control') ?? ''

  if (response.status !== 404) {
    fail(`${probeUrl}: expected 404 for missing editorial asset, got ${response.status}`)
  }
  if (contentType.includes('text/html')) {
    fail(`${probeUrl}: missing editorial asset must not be served as text/html`)
  }
  if (!cacheControlForbidsStorage(cacheControl)) {
    fail(`${probeUrl}: missing editorial asset must not be cacheable, got Cache-Control: ${cacheControl || '(missing)'}`)
  }

  log(`✓ missing editorial asset probe (${response.status}, ${contentType || 'no content-type'}, ${cacheControl || 'no cache-control'})`)
}

async function checkMissingEventCoverProbe() {
  const probePath = `/covers/events/__missing-public-cover-probe-${Date.now()}.svg`
  const response = await request(toUrl(probePath), { method: 'HEAD' })
  const contentType = response.headers.get('content-type') ?? ''
  const cacheControl = response.headers.get('cache-control') ?? ''

  if (response.status !== 404) {
    fail(`${probePath}: expected 404 for missing event cover, got ${response.status}`)
  }
  if (contentType.includes('text/html')) {
    fail(`${probePath}: missing event cover must not be served as text/html`)
  }
  if (!cacheControlForbidsStorage(cacheControl)) {
    fail(`${probePath}: missing event cover must not be cacheable, got Cache-Control: ${cacheControl || '(missing)'}`)
  }

  log(`✓ missing event cover probe (${response.status}, ${contentType || 'no content-type'}, ${cacheControl || 'no cache-control'})`)
}
