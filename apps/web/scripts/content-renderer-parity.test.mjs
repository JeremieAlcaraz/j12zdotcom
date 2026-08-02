import { afterEach, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'

import { compareRendererParity } from './content-renderer-parity.mjs'

const roots = []
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function sha256(content) {
  return createHash('sha256').update(content).digest('hex')
}

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

function release(root, name, { html, stableAsset = 'cover', bundle = 'bundle', extraStableAsset = null }) {
  const directory = join(root, name)
  const routes = [{ kind: 'html', path: 'blog/article/index.html', url: '/blog/article/' }]
  const assets = [
    { path: 'covers/blog/cover.webp', sha256: sha256(stableAsset) },
    { path: `_astro/${bundle}.js`, sha256: sha256(bundle) },
    ...(extraStableAsset ? [{ path: 'covers/legacy-extra.webp', sha256: sha256(extraStableAsset) }] : []),
  ]
  write(join(directory, 'public/blog/article/index.html'), html)
  write(join(directory, 'public/covers/blog/cover.webp'), stableAsset)
  write(join(directory, `public/_astro/${bundle}.js`), bundle)
  if (extraStableAsset) write(join(directory, 'public/covers/legacy-extra.webp'), extraStableAsset)
  write(join(directory, 'manifest.json'), JSON.stringify({ output: { routes, assets } }))
  return directory
}

test('allows only hashed Astro bundle path differences', () => {
  const root = mkdtempSync(join(tmpdir(), 'renderer-parity-'))
  roots.push(root)
  const full = release(root, 'full', {
    html: '<script src="/_astro/full.js"></script><h1>Article</h1>',
    bundle: 'full',
    extraStableAsset: 'full-build-only',
  })
  const isolated = release(root, 'isolated', { html: '<script src="/_astro/isolated.js"></script><h1>Article</h1>', bundle: 'isolated' })

  expect(compareRendererParity({ fullReleaseDir: full, isolatedReleaseDir: isolated })).toEqual({
    routeCount: 1,
    stableAssetCount: 1,
    fullOnlyStableAssets: ['covers/legacy-extra.webp'],
    allowedBundleDifference: { fullAssets: 1, isolatedAssets: 1 },
  })
})

test('rejects route content and non-bundle asset differences', () => {
  const root = mkdtempSync(join(tmpdir(), 'renderer-parity-'))
  roots.push(root)
  const full = release(root, 'full', { html: '<h1>Article complet</h1>' })
  const changedContent = release(root, 'changed-content', { html: '<h1>Article tronqué</h1>' })
  const changedLink = release(root, 'changed-link', { html: '<h1>Article complet</h1><a href="/different/">Suite</a>' })
  const changedAsset = release(root, 'changed-asset', { html: '<h1>Article complet</h1>', stableAsset: 'other cover' })

  expect(() => compareRendererParity({ fullReleaseDir: full, isolatedReleaseDir: changedContent }))
    .toThrow('renderer content parity mismatch')
  expect(() => compareRendererParity({ fullReleaseDir: full, isolatedReleaseDir: changedLink }))
    .toThrow('renderer content parity mismatch')
  expect(() => compareRendererParity({ fullReleaseDir: full, isolatedReleaseDir: changedAsset }))
    .toThrow('renderer non-bundle asset parity mismatch')
})
