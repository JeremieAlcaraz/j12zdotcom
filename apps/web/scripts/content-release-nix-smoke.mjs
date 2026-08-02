#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { compareRendererParity } from './content-renderer-parity.mjs'

const SOURCE_COMMIT = 'd'.repeat(40)
const RENDERER_COMMIT = 'c'.repeat(40)

function fail(message) {
  throw new Error(`[content-release-nix-smoke] ${message}`)
}

function parseArgs(argv) {
  const values = new Map()
  for (let index = 0; index < argv.length; index += 2) {
    const key = argv[index]
    const value = argv[index + 1]
    if (!key?.startsWith('--') || value === undefined) fail(`invalid arguments near ${key ?? '<end>'}`)
    values.set(key.slice(2), value)
  }
  for (const required of ['builder', 'fixture', 'full-builder', 'output', 'workdir']) {
    if (!values.has(required)) fail(`missing --${required}`)
  }
  return {
    builder: resolve(values.get('builder')),
    fixture: resolve(values.get('fixture')),
    fullBuilder: resolve(values.get('full-builder')),
    output: resolve(values.get('output')),
    workdir: resolve(values.get('workdir')),
    maxWarmMs: Number(values.get('max-warm-ms') ?? '60000'),
    profile: values.get('profile') ?? 'smoke',
  }
}

function elapsedMs(start) {
  return Number(process.hrtime.bigint() - start) / 1_000_000
}

function runTimed(label, command, args) {
  const start = process.hrtime.bigint()
  console.error(`[content-release-nix-smoke] ${label}`)
  execFileSync(command, args, { stdio: 'inherit' })
  return Math.round(elapsedMs(start))
}

function sha256(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

function listFiles(root) {
  const files = []
  function visit(current) {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name)
      if (entry.isDirectory()) visit(path)
      else if (entry.isFile()) files.push(relative(root, path))
      else fail(`unexpected non-file output entry: ${path}`)
    }
  }
  visit(root)
  return files.sort()
}

function compareTrees(left, right) {
  const leftFiles = listFiles(left)
  const rightFiles = listFiles(right)
  if (JSON.stringify(leftFiles) !== JSON.stringify(rightFiles)) {
    fail(`output file inventories differ:\nleft=${leftFiles.join(',')}\nright=${rightFiles.join(',')}`)
  }
  for (const path of leftFiles) {
    if (sha256(join(left, path)) !== sha256(join(right, path))) {
      fail(`deterministic output differs: ${path}`)
    }
  }
  return leftFiles.length
}

function assertManifest(releaseDir, { expectedArticleSlugs, profile }) {
  const manifest = JSON.parse(readFileSync(join(releaseDir, 'manifest.json'), 'utf8'))
  if (manifest.sourceRelease?.commit !== SOURCE_COMMIT) fail('source commit provenance mismatch')
  if (manifest.renderer?.commit !== RENDERER_COMMIT) fail('renderer commit provenance mismatch')

  const routes = manifest.output?.routes
  const assets = manifest.output?.assets
  if (!Array.isArray(routes) || !Array.isArray(assets)) fail('manifest routes/assets are missing')
  const urls = new Set(routes.map((route) => route.url))
  for (const expected of [
    '/atom/article',
    '/atom/index.xml',
    '/blog/',
    '/categories/',
    '/content-sitemap.xml',
    '/search-index.json',
  ]) {
    if (!urls.has(expected)) fail(`required route is missing: ${expected}`)
  }
  for (const slug of expectedArticleSlugs) {
    if (!urls.has(`/blog/${slug}/`)) fail(`required article route is missing: ${slug}`)
  }
  const articleCount = routes.filter((route) => /^\/blog\/[^/]+\/$/u.test(route.url)).length
  if (articleCount !== expectedArticleSlugs.length) {
    fail(`expected ${expectedArticleSlugs.length} rendered articles, found ${articleCount}`)
  }

  if (profile === 'smoke') {
    const assetPaths = new Set(assets.map((asset) => asset.path))
    for (const expected of [
      'covers/blog/productivite-douce-header.webp',
      'covers/blog/productivite-douce-todoux-cozy.webp',
      'generated/mermaid/organiser-sa-semaine-sans-se-durcir/rituel-vendredi-doux.svg',
      'images/authors/saint-exupery.jpg',
    ]) {
      if (!assetPaths.has(expected)) fail(`required referenced asset is missing: ${expected}`)
    }
  }

  for (const entry of [...routes, ...assets]) {
    const path = join(releaseDir, 'public', entry.path)
    if (!existsSync(path) || !statSync(path).isFile()) fail(`manifest output is missing: ${entry.path}`)
    if (sha256(path) !== entry.sha256) fail(`manifest checksum mismatch: ${entry.path}`)
  }
  return manifest
}

function assertNoLocks(root) {
  if (!existsSync(root)) return
  const locks = []
  function visit(current) {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name)
      if (entry.name.endsWith('.lock') || entry.name.includes('.pending-')) locks.push(path)
      if (entry.isDirectory()) visit(path)
    }
  }
  visit(root)
  if (locks.length > 0) fail(`renderer workspace locks remain: ${locks.join(', ')}`)
}

function main() {
  const options = parseArgs(process.argv.slice(2))
  if (!Number.isFinite(options.maxWarmMs) || options.maxWarmMs <= 0) fail('--max-warm-ms must be positive')
  if (!['smoke', 'current'].includes(options.profile)) fail('--profile must be smoke or current')
  rmSync(options.workdir, { recursive: true, force: true })
  mkdirSync(options.workdir, { recursive: true })

  const sourceRelease = join(options.workdir, 'source-release')
  const staticFirst = join(options.workdir, 'static-first')
  const staticSecond = join(options.workdir, 'static-second')
  const staticFull = join(options.workdir, 'static-full')
  const workspaceParent = join(options.workdir, 'workspaces')
  const fullWorkspaceParent = join(options.workdir, 'full-workspaces')
  const sourceBuilder = join(options.builder, 'bin', 'build-j12z-content-release')
  const staticBuilder = join(options.builder, 'bin', 'build-j12z-content-static-release')
  const fullStaticBuilder = join(options.fullBuilder, 'bin', 'build-j12z-content-static-release')

  const sourceMs = runTimed('build immutable source artifact', sourceBuilder, [
    '--input', options.fixture,
    '--source-commit', SOURCE_COMMIT,
    '--renderer-commit', RENDERER_COMMIT,
    '--output', sourceRelease,
  ])
  const sourceManifest = JSON.parse(readFileSync(join(sourceRelease, 'manifest.json'), 'utf8'))
  const expectedArticleSlugs = sourceManifest.payload.articles.map((article) => article.slug).sort()

  const firstMs = runTimed('first packaged partial-SSG render', staticBuilder, [
    '--source-release', sourceRelease,
    '--renderer-commit', RENDERER_COMMIT,
    '--workspace-parent', workspaceParent,
    '--output', staticFirst,
  ])
  const secondMs = runTimed('repeat packaged partial-SSG render', staticBuilder, [
    '--source-release', sourceRelease,
    '--renderer-commit', RENDERER_COMMIT,
    '--workspace-parent', workspaceParent,
    '--output', staticSecond,
  ])
  const fullMs = runTimed('full-page renderer parity reference', fullStaticBuilder, [
    '--source-release', sourceRelease,
    '--renderer-commit', RENDERER_COMMIT,
    '--workspace-parent', fullWorkspaceParent,
    '--output', staticFull,
  ])

  const expected = { expectedArticleSlugs, profile: options.profile }
  const firstManifest = assertManifest(staticFirst, expected)
  const secondManifest = assertManifest(staticSecond, expected)
  assertManifest(staticFull, expected)
  if (firstManifest.releaseId !== secondManifest.releaseId) fail('release identity changed between repeated renders')
  const comparedFiles = compareTrees(staticFirst, staticSecond)
  const parity = compareRendererParity({ fullReleaseDir: staticFull, isolatedReleaseDir: staticFirst })
  assertNoLocks(workspaceParent)
  assertNoLocks(fullWorkspaceParent)
  if (secondMs >= options.maxWarmMs) {
    fail(`warm render took ${secondMs}ms, limit is ${options.maxWarmMs}ms`)
  }

  const report = {
    schemaVersion: '1.0.0',
    profile: options.profile,
    releaseId: firstManifest.releaseId,
    articleCount: firstManifest.output.routes.filter((route) => /^\/blog\/[^/]+\/$/u.test(route.url)).length,
    routeCount: firstManifest.output.routes.length,
    assetCount: firstManifest.output.assets.length,
    comparedFiles,
    parity,
    durations: { sourceMs, firstMs, warmMs: secondMs, fullMs },
    warmLimitMs: options.maxWarmMs,
  }
  mkdirSync(options.output, { recursive: true })
  writeFileSync(join(options.output, 'result.json'), `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify(report))
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
