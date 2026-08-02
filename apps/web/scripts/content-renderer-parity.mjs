import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

function canonicalJson(value) {
  if (Array.isArray(value)) return value.map(canonicalJson)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalJson(value[key])]))
  }
  return value
}

function normalizeTextRoute(content) {
  return content
    .replace(/\/_astro\/[A-Za-z0-9._/-]+/gu, '/_astro/<bundle>')
    .replace(/data-astro-cid-[a-z0-9_-]+/gu, 'data-astro-cid-<scope>')
    .replace(/\s+/gu, ' ')
    .trim()
}

function htmlPublicInvariants(content) {
  const withoutExecutableMarkup = content
    .replace(/<script\b[\s\S]*?<\/script>/giu, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/giu, ' ')
  const references = [...withoutExecutableMarkup.matchAll(/\b(?:href|src)=["']([^"']+)["']/giu)]
    .map((match) => match[1])
    .filter((reference) => !reference.startsWith('/_astro/'))
    .sort()
  const text = withoutExecutableMarkup
    .replace(/<[^>]+>/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
  return JSON.stringify({ references, text })
}

function normalizedRouteContent(releaseDir, route) {
  const content = readFileSync(join(releaseDir, 'public', route.path), 'utf8')
  if (route.kind === 'json') return JSON.stringify(canonicalJson(JSON.parse(content)))
  if (route.kind === 'html') return htmlPublicInvariants(content)
  return normalizeTextRoute(content)
}

function routeInventory(manifest) {
  return manifest.output.routes
    .map((route) => ({ kind: route.kind, path: route.path, url: route.url }))
    .sort((left, right) => left.url.localeCompare(right.url))
}

function stableAssetInventory(manifest) {
  return manifest.output.assets
    .filter((asset) => !asset.path.startsWith('_astro/'))
    .map((asset) => ({ path: asset.path, sha256: asset.sha256 }))
    .sort((left, right) => left.path.localeCompare(right.path))
}

export function compareRendererParity({ fullReleaseDir, isolatedReleaseDir }) {
  const fullManifest = JSON.parse(readFileSync(join(fullReleaseDir, 'manifest.json'), 'utf8'))
  const isolatedManifest = JSON.parse(readFileSync(join(isolatedReleaseDir, 'manifest.json'), 'utf8'))
  const fullRoutes = routeInventory(fullManifest)
  const isolatedRoutes = routeInventory(isolatedManifest)
  if (JSON.stringify(fullRoutes) !== JSON.stringify(isolatedRoutes)) {
    throw new Error(`renderer route parity mismatch:\nfull=${JSON.stringify(fullRoutes)}\nisolated=${JSON.stringify(isolatedRoutes)}`)
  }

  for (const route of isolatedManifest.output.routes) {
    const fullRoute = fullManifest.output.routes.find((candidate) => candidate.url === route.url)
    const fullContent = normalizedRouteContent(fullReleaseDir, fullRoute)
    const isolatedContent = normalizedRouteContent(isolatedReleaseDir, route)
    if (fullContent !== isolatedContent) {
      const digest = (value) => createHash('sha256').update(value).digest('hex')
      throw new Error(`renderer content parity mismatch for ${route.url}: full=${digest(fullContent)} isolated=${digest(isolatedContent)}`)
    }
  }

  const fullStableAssets = stableAssetInventory(fullManifest)
  const isolatedStableAssets = stableAssetInventory(isolatedManifest)
  const fullStableAssetMap = new Map(fullStableAssets.map((asset) => [asset.path, asset.sha256]))
  const missingOrChangedStableAssets = isolatedStableAssets.filter(
    (asset) => fullStableAssetMap.get(asset.path) !== asset.sha256,
  )
  if (missingOrChangedStableAssets.length > 0) {
    throw new Error(`renderer non-bundle asset parity mismatch: ${JSON.stringify(missingOrChangedStableAssets)}`)
  }
  const isolatedStableAssetPaths = new Set(isolatedStableAssets.map((asset) => asset.path))
  const fullOnlyStableAssets = fullStableAssets
    .filter((asset) => !isolatedStableAssetPaths.has(asset.path))
    .map((asset) => asset.path)

  return {
    routeCount: isolatedRoutes.length,
    stableAssetCount: isolatedStableAssets.length,
    fullOnlyStableAssets,
    allowedBundleDifference: {
      fullAssets: fullManifest.output.assets.filter((asset) => asset.path.startsWith('_astro/')).length,
      isolatedAssets: isolatedManifest.output.assets.filter((asset) => asset.path.startsWith('_astro/')).length,
    },
  }
}
