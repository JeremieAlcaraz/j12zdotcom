import { afterEach, describe, expect, test } from 'bun:test'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { hostname, tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { generateAtomFeed } from '../src/features/blog/rss/atomFeed.ts'
import { buildContentRelease } from './content-release.ts'
import {
  acquireRendererWorkspaceLock,
  materializeStaticRendererPages,
  packageStaticContentRelease,
  RENDERER_WORKSPACE_LOCK_METADATA_FILE,
  RENDERER_WORKSPACE_LOCK_SCHEMA_VERSION,
  STATIC_CONTENT_RELEASE_SCHEMA_VERSION,
  STATIC_RENDERER_CONTRACT_PATHS,
} from './content-static-release.ts'

const roots = []
const SOURCE_COMMIT = 'a'.repeat(40)
const RENDERER_COMMIT = 'b'.repeat(40)
const SOURCE_CONTRACT_PATHS = [
  'astro.config.ts',
  'scripts/content-release-safety.ts',
  'src/content/collections/articles.ts',
  'src/content/j12z-content-mirror.ts',
  'src/features/blog/components/article-mdx-components.ts',
  'src/features/blog/components/core-editorial-components.ts',
  'src/features/blog/components/editorial-components-registry.ts',
  'src/pages/blog/[slug].astro',
]

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function write(path, content) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

function createFixture() {
  const root = mkdtempSync(join(tmpdir(), 'j12z-static-content-release-'))
  roots.push(root)
  const rendererRoot = join(root, 'renderer')
  const rendererWebRoot = join(rendererRoot, 'apps', 'web')
  const inputDir = join(root, 'input')
  const sourceReleaseDir = join(root, 'source-release')
  const buildClientDir = join(root, 'client')

  for (const path of new Set([
    ...STATIC_RENDERER_CONTRACT_PATHS,
    ...SOURCE_CONTRACT_PATHS.map((path) => `apps/web/${path}`),
  ])) {
    write(join(rendererRoot, path), `renderer contract fixture: ${path}\n`)
  }

  write(join(inputDir, 'manifest.json'), JSON.stringify({
    mirrorMode: 'prod',
    sourceSchemaVersion: '1.0.0',
    sourceExportMode: 'public',
    sourceGeneratedAt: '2026-07-23T10:00:00Z',
  }, null, 2) + '\n')

  return { root, rendererRoot, rendererWebRoot, inputDir, sourceReleaseDir, buildClientDir }
}

function article({
  slug = 'article-test',
  title = 'Article test',
  themes = ['organisation'],
  body = '<ArticleParagraph>Une semaine habitable.</ArticleParagraph>',
} = {}) {
  return { slug, title, themes, source: [
    '---',
    'exportMode: public',
    'bodyFormat: mdx-j12zdotcom',
    'editorialStatus: published',
    'draft: false',
    `title: ${title}`,
    `themes: [${themes.join(', ')}]`,
    `sourcePath: content/blog/${slug}.md`,
    '---',
    '',
    body,
    '',
  ].join('\n') }
}

function buildSourceRelease(fixture, articles) {
  rmSync(join(fixture.inputDir, 'articles'), { recursive: true, force: true })
  rmSync(join(fixture.inputDir, '_records'), { recursive: true, force: true })
  for (const value of articles) {
    write(join(fixture.inputDir, 'articles', `${value.slug}.mdx`), value.source)
    write(join(fixture.inputDir, '_records', 'articles', `${value.slug}.json`), JSON.stringify({
      slug: value.slug,
      editorialStatus: 'published',
      themes: value.themes,
    }, null, 2) + '\n')
  }
  return buildContentRelease({
    inputDir: fixture.inputDir,
    outputDir: fixture.sourceReleaseDir,
    rendererRoot: fixture.rendererWebRoot,
    sourceCommit: SOURCE_COMMIT,
    rendererCommit: RENDERER_COMMIT,
  })
}

function writeClientBuild(fixture, articles) {
  rmSync(fixture.buildClientDir, { recursive: true, force: true })
  const articleLinks = articles.map((value) => `<a href="/blog/${value.slug}/">${value.title}</a>`).join('')
  write(join(fixture.buildClientDir, 'blog', 'index.html'), `<html><head><link rel="stylesheet" href="/_astro/main.css"><script type="module" src="/_astro/main.js"></script></head><body>${articleLinks}<img src="/covers/blog/hero.svg"></body></html>`)
  for (const value of articles) {
    write(join(fixture.buildClientDir, 'blog', value.slug, 'index.html'), `<html><head><link rel="stylesheet" href="/_astro/main.css"></head><body><h1>${value.title}</h1></body></html>`)
  }

  const themes = [...new Set(articles.flatMap((value) => value.themes))].sort()
  write(join(fixture.buildClientDir, 'categories', 'index.html'), `<html><body>${themes.join(',')}</body></html>`)
  for (const theme of themes) write(join(fixture.buildClientDir, 'categories', theme, 'index.html'), `<html><body>${theme}</body></html>`)
  for (const theme of new Set([...themes, 'productivite'])) write(join(fixture.buildClientDir, 'theme', theme, 'index.html'), `<html><body>${theme}</body></html>`)

  write(join(fixture.buildClientDir, 'search-index.json'), JSON.stringify(articles.map((value) => ({
    id: value.slug,
    kind: 'article',
    title: value.title,
  }))))
  const atomEntries = articles.map((value) => `<entry><id>https://jeremiealcaraz.com/blog/${value.slug}/</id></entry>`).join('')
  write(join(fixture.buildClientDir, 'atom', 'article'), `<feed>${atomEntries}</feed>`)
  write(join(fixture.buildClientDir, 'atom', 'index.xml'), `<feed>${atomEntries}</feed>`)
  write(join(fixture.buildClientDir, 'content-sitemap.xml'), `<urlset>${articles.map((value) => `<loc>https://jeremiealcaraz.com/blog/${value.slug}/</loc>`).join('')}</urlset>`)

  write(join(fixture.buildClientDir, '_astro', 'main.css'), '@font-face{src:url("./font.woff2")}')
  write(join(fixture.buildClientDir, '_astro', 'main.js'), 'import "./chunk.js";')
  write(join(fixture.buildClientDir, '_astro', 'chunk.js'), 'export const ready = true;')
  write(join(fixture.buildClientDir, '_astro', 'font.woff2'), 'font-fixture')
  write(join(fixture.buildClientDir, 'covers', 'blog', 'hero.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
}

function packageRelease(fixture, outputName, previousReleaseDir) {
  return packageStaticContentRelease({
    buildClientDir: fixture.buildClientDir,
    outputDir: join(fixture.root, outputName),
    rendererRoot: fixture.rendererRoot,
    rendererCommit: RENDERER_COMMIT,
    sourceReleaseDir: fixture.sourceReleaseDir,
    ...(previousReleaseDir ? { previousReleaseDir } : {}),
  })
}

describe('static renderer workspace', () => {
  test('materializes only the content-owned Astro pages from the renderer contract', () => {
    const fixture = createFixture()
    const workspaceRoot = join(fixture.root, 'renderer-workspace')
    write(join(fixture.rendererRoot, 'apps/web/src/pages/auth/signin.astro'), '<p>not content-owned</p>')
    write(join(workspaceRoot, 'apps/web/src/pages/legacy.astro'), '<p>remove me</p>')
    chmodSync(join(workspaceRoot, 'apps/web/src/pages'), 0o555)
    chmodSync(join(workspaceRoot, 'apps/web/src'), 0o555)

    materializeStaticRendererPages(fixture.rendererRoot, workspaceRoot)

    for (const contractPath of STATIC_RENDERER_CONTRACT_PATHS.filter(path => path.startsWith('apps/web/src/pages/'))) {
      expect(existsSync(join(workspaceRoot, contractPath))).toBe(true)
    }
    expect(existsSync(join(workspaceRoot, 'apps/web/src/pages/auth/signin.astro'))).toBe(false)
    expect(existsSync(join(workspaceRoot, 'apps/web/src/pages/legacy.astro'))).toBe(false)
  })
})

describe('static renderer aliases', () => {
  test('covers every TypeScript path alias required by the packaged Astro renderer', () => {
    const webRoot = dirname(dirname(fileURLToPath(import.meta.url)))
    const astroConfig = readFileSync(join(webRoot, 'astro.config.ts'), 'utf8')
    const aliasBlock = astroConfig.match(
      /isStaticContentRender \? \{\s*alias: \{([\s\S]*?)\n\s*\},\n\s*\} : \{\}\)/u,
    )
    expect(aliasBlock).not.toBeNull()
    const staticAliases = [...aliasBlock[1].matchAll(/['"]([^'"]+)['"]\s*:/gu)]
      .map((match) => match[1])
      .sort()
    const tsconfig = JSON.parse(readFileSync(join(webRoot, 'tsconfig.json'), 'utf8'))
    const typescriptAliases = Object.keys(tsconfig.compilerOptions.paths)
      .filter((alias) => alias.startsWith('@'))
      .map((alias) => alias.replace(/\/\*$/u, ''))
      .sort()

    for (const alias of staticAliases) {
      expect(typescriptAliases.some((candidate) => candidate === alias || candidate.startsWith(`${alias}/`))).toBe(true)
    }
    for (const alias of typescriptAliases) {
      expect(staticAliases.some((candidate) => alias === candidate || alias.startsWith(`${candidate}/`))).toBe(true)
    }
  })
})

describe('renderer workspace lock', () => {
  function createWorkspaceRoot() {
    const root = mkdtempSync(join(tmpdir(), 'j12z-renderer-lock-'))
    roots.push(root)
    return join(root, 'workspace')
  }

  test('rejects a lock owned by a live process and releases its own lock', () => {
    const workspaceRoot = createWorkspaceRoot()
    const lock = acquireRendererWorkspaceLock(workspaceRoot, { installSignalHandlers: false })

    expect(lock.metadata.schemaVersion).toBe(RENDERER_WORKSPACE_LOCK_SCHEMA_VERSION)
    expect(lock.metadata.pid).toBe(process.pid)
    expect(lock.metadata.hostname).toBe(hostname())
    expect(existsSync(join(lock.path, RENDERER_WORKSPACE_LOCK_METADATA_FILE))).toBe(true)
    expect(() => acquireRendererWorkspaceLock(workspaceRoot, { installSignalHandlers: false }))
      .toThrow(/renderer workspace is already in use.*pid/u)

    lock.release()
    expect(existsSync(lock.path)).toBe(false)
  })

  test('reclaims a same-host lock whose owner process is dead', () => {
    const workspaceRoot = createWorkspaceRoot()
    const stale = acquireRendererWorkspaceLock(workspaceRoot, {
      installSignalHandlers: false,
      ownerToken: 'stale-owner',
      pid: 424242,
    })

    const recovered = acquireRendererWorkspaceLock(workspaceRoot, {
      installSignalHandlers: false,
      isProcessAlive: (pid) => pid !== 424242,
      ownerToken: 'new-owner',
    })

    expect(recovered.metadata.ownerToken).toBe('new-owner')
    expect(JSON.parse(readFileSync(join(recovered.path, RENDERER_WORKSPACE_LOCK_METADATA_FILE), 'utf8')).ownerToken)
      .toBe('new-owner')
    recovered.release()
    expect(existsSync(stale.path)).toBe(false)
  })

  test('fails closed for locks from another host or with invalid metadata', () => {
    const foreignWorkspace = createWorkspaceRoot()
    const foreign = acquireRendererWorkspaceLock(foreignWorkspace, {
      hostname: 'another-renderer-host',
      installSignalHandlers: false,
      ownerToken: 'foreign-owner',
      pid: 424243,
    })
    expect(() => acquireRendererWorkspaceLock(foreignWorkspace, { installSignalHandlers: false }))
      .toThrow(/locked by another host.*inspected manually/u)
    foreign.release()

    const invalidWorkspace = createWorkspaceRoot()
    const invalidLock = `${invalidWorkspace}.lock`
    mkdirSync(invalidLock)
    writeFileSync(join(invalidLock, RENDERER_WORKSPACE_LOCK_METADATA_FILE), '{not-json}\n')
    expect(() => acquireRendererWorkspaceLock(invalidWorkspace, { installSignalHandlers: false }))
      .toThrow(/lock is unreadable.*inspected manually/u)

    const mismatchedWorkspace = createWorkspaceRoot()
    const mismatched = acquireRendererWorkspaceLock(mismatchedWorkspace, {
      installSignalHandlers: false,
      ownerToken: 'mismatched-owner',
    })
    const mismatchedMetadataPath = join(mismatched.path, RENDERER_WORKSPACE_LOCK_METADATA_FILE)
    const mismatchedMetadata = JSON.parse(readFileSync(mismatchedMetadataPath, 'utf8'))
    writeFileSync(mismatchedMetadataPath, `${JSON.stringify({ ...mismatchedMetadata, workspaceKey: 'another-workspace' }, null, 2)}\n`)
    expect(() => acquireRendererWorkspaceLock(mismatchedWorkspace, { installSignalHandlers: false }))
      .toThrow(/lock identifies another workspace.*inspected manually/u)
    mismatched.release()
  })

  test('never removes a lock after its ownership token changes', () => {
    const workspaceRoot = createWorkspaceRoot()
    const lock = acquireRendererWorkspaceLock(workspaceRoot, {
      installSignalHandlers: false,
      ownerToken: 'first-owner',
    })
    const metadataPath = join(lock.path, RENDERER_WORKSPACE_LOCK_METADATA_FILE)
    const metadata = JSON.parse(readFileSync(metadataPath, 'utf8'))
    writeFileSync(metadataPath, `${JSON.stringify({ ...metadata, ownerToken: 'replacement-owner' }, null, 2)}\n`)

    lock.release()
    expect(existsSync(lock.path)).toBe(true)
  })

  for (const terminationSignal of ['SIGINT', 'SIGTERM']) {
    test(`removes its lock before terminating on ${terminationSignal}`, async () => {
      const workspaceRoot = createWorkspaceRoot()
      const moduleUrl = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'content-static-release.ts')).href
      const childSource = `
        import { acquireRendererWorkspaceLock } from ${JSON.stringify(moduleUrl)};
        acquireRendererWorkspaceLock(${JSON.stringify(workspaceRoot)});
        console.log('LOCK_READY');
        setInterval(() => {}, 1000);
      `
      const child = spawn(process.execPath, ['-e', childSource], {
        cwd: dirname(fileURLToPath(import.meta.url)),
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      let stderr = ''
      child.stderr.setEncoding('utf8')
      child.stderr.on('data', (chunk) => { stderr += chunk })
      const exited = new Promise((resolve) => child.once('exit', resolve))

      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`child lock acquisition timed out: ${stderr}`)), 5000)
        child.once('exit', (code, signal) => {
          clearTimeout(timer)
          reject(new Error(`child exited before acquiring lock: code=${code} signal=${signal} ${stderr}`))
        })
        child.stdout.setEncoding('utf8')
        child.stdout.on('data', (chunk) => {
          if (!chunk.includes('LOCK_READY')) return
          clearTimeout(timer)
          resolve()
        })
      })

      expect(existsSync(`${workspaceRoot}.lock`)).toBe(true)
      child.kill(terminationSignal)
      await exited
      expect(existsSync(`${workspaceRoot}.lock`)).toBe(false)
    }, 10_000)
  }
})

describe('deterministic discovery output', () => {
  test('uses a stable Atom timestamp when a release has no articles', () => {
    const feed = generateAtomFeed({
      title: 'Empty feed',
      siteUrl: 'https://jeremiealcaraz.com',
      feedPath: '/atom/article',
      author: { name: 'Jérémie Alcaraz' },
    }, [])
    expect(feed).toContain('<updated>1970-01-01T00:00:00.000Z</updated>')
  })
})

describe('packageStaticContentRelease', () => {
  test('builds a deterministic static artifact with routes and recursively referenced assets', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const first = packageRelease(fixture, 'static-a')
    const second = packageRelease(fixture, 'static-b')

    expect(first).toEqual(second)
    expect(first.schemaVersion).toBe(STATIC_CONTENT_RELEASE_SCHEMA_VERSION)
    expect(first.sourceRelease.commit).toBe(SOURCE_COMMIT)
    expect(first.renderer.commit).toBe(RENDERER_COMMIT)
    expect(first.security.policyVersion).toBe('1.0.0')
    expect(first.output.routes.map((route) => route.url)).toContain('/blog/article-test/')
    expect(first.output.routes.map((route) => route.url)).toContain('/content-sitemap.xml')
    expect(first.output.assets.map((asset) => asset.path)).toEqual([
      '_astro/chunk.js',
      '_astro/font.woff2',
      '_astro/main.css',
      '_astro/main.js',
      'covers/blog/hero.svg',
    ])
    expect(readFileSync(join(fixture.root, 'static-a', 'manifest.json'), 'utf8'))
      .toBe(readFileSync(join(fixture.root, 'static-b', 'manifest.json'), 'utf8'))
    expect(existsSync(join(fixture.root, 'static-a', 'public', '_astro', 'chunk.js'))).toBe(true)
  })

  test('changes identity for corrections and records routes removed since the previous release', () => {
    const fixture = createFixture()
    const initialArticles = [
      article(),
      article({ slug: 'second', title: 'Second article', themes: ['numerique'] }),
    ]
    buildSourceRelease(fixture, initialArticles)
    writeClientBuild(fixture, initialArticles)
    const initial = packageRelease(fixture, 'static-initial')

    const correctedArticles = [article({ title: 'Article corrigé' })]
    buildSourceRelease(fixture, correctedArticles)
    writeClientBuild(fixture, correctedArticles)
    const corrected = packageRelease(fixture, 'static-corrected', join(fixture.root, 'static-initial'))

    expect(corrected.releaseId).not.toBe(initial.releaseId)
    expect(corrected.output.previousReleaseId).toBe(initial.releaseId)
    expect(corrected.output.removedRoutes).toContainEqual({
      path: 'blog/second/index.html',
      url: '/blog/second/',
    })
    expect(corrected.output.removedRoutes).toContainEqual({
      path: 'categories/numerique/index.html',
      url: '/categories/numerique/',
    })
    expect(existsSync(join(fixture.root, 'static-corrected', 'public', 'blog', 'second', 'index.html'))).toBe(false)
  })

  test('rejects missing referenced assets and preserves the previous atomic output', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)
    packageRelease(fixture, 'static')
    const previousManifest = readFileSync(join(fixture.root, 'static', 'manifest.json'), 'utf8')

    rmSync(join(fixture.buildClientDir, '_astro', 'chunk.js'))
    expect(() => packageRelease(fixture, 'static')).toThrow('referenced asset is missing')
    expect(readFileSync(join(fixture.root, 'static', 'manifest.json'), 'utf8')).toBe(previousManifest)
  })

  test('rejects renderer commit and contract mismatches before packaging', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    expect(() => packageStaticContentRelease({
      buildClientDir: fixture.buildClientDir,
      outputDir: join(fixture.root, 'static'),
      rendererRoot: fixture.rendererRoot,
      rendererCommit: 'c'.repeat(40),
      sourceReleaseDir: fixture.sourceReleaseDir,
    })).toThrow('does not match requested renderer')

    const sourceManifestPath = join(fixture.sourceReleaseDir, 'manifest.json')
    const sourceManifest = JSON.parse(readFileSync(sourceManifestPath, 'utf8'))
    sourceManifest.renderer.contractVersion = '0.9.0'
    write(sourceManifestPath, JSON.stringify(sourceManifest, null, 2) + '\n')
    expect(() => packageRelease(fixture, 'static-version')).toThrow('source renderer contract')

    buildSourceRelease(fixture, articles)
    write(join(fixture.rendererWebRoot, 'astro.config.ts'), 'tampered renderer contract\n')
    expect(() => packageRelease(fixture, 'static')).toThrow('renderer contract mismatch')
  })

  test('rejects an altered renderer contract path inventory before hashing', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const sourceManifestPath = join(fixture.sourceReleaseDir, 'manifest.json')
    const originalManifest = readFileSync(sourceManifestPath, 'utf8')
    const tamper = (mutate) => {
      const manifest = JSON.parse(originalManifest)
      mutate(manifest.renderer.contractPaths)
      write(sourceManifestPath, JSON.stringify(manifest, null, 2) + '\n')
    }

    // Emptying the declared inventory does not change the release identity,
    // because contractPaths is not part of what the release ID commits to.
    // The canonical-inventory check must reject this independently.
    tamper((paths) => { paths.length = 0 })
    expect(() => packageRelease(fixture, 'static-empty')).toThrow('does not match the canonical renderer contract inventory')

    tamper((paths) => { paths.pop() })
    expect(() => packageRelease(fixture, 'static-missing')).toThrow(/canonical renderer contract inventory.*missing:/s)

    tamper((paths) => { paths.push('src/pages/blog/index.astro') })
    expect(() => packageRelease(fixture, 'static-unexpected')).toThrow(/canonical renderer contract inventory.*unexpected:/s)

    tamper((paths) => { const [first, second] = paths; paths[0] = second; paths[1] = first })
    expect(() => packageRelease(fixture, 'static-reordered')).toThrow('order does not match the canonical inventory')

    tamper((paths) => { paths.push(paths[0]) })
    expect(() => packageRelease(fixture, 'static-duplicate')).toThrow('contains duplicate entries')

    write(sourceManifestPath, originalManifest)
    expect(() => packageRelease(fixture, 'static-canonical')).not.toThrow()
  })

  test('rejects inconsistent search and article route inventories', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    write(join(fixture.buildClientDir, 'search-index.json'), '[]')
    expect(() => packageRelease(fixture, 'static-search')).toThrow('search article inventory mismatch')

    writeClientBuild(fixture, articles)
    write(join(fixture.buildClientDir, 'blog', 'stale', 'index.html'), '<h1>Stale</h1>')
    expect(() => packageRelease(fixture, 'static-routes')).toThrow('article route inventory mismatch')
  })

  test('rejects a stale article reference left in the blog listing', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const blogIndexPath = join(fixture.buildClientDir, 'blog', 'index.html')
    write(blogIndexPath, readFileSync(blogIndexPath, 'utf8').replace(
      '</body>',
      '<a href="/blog/removed-article/">Removed article</a></body>',
    ))

    expect(() => packageRelease(fixture, 'static-stale-listing')).toThrow('blog listing article inventory mismatch')
    expect(() => packageRelease(fixture, 'static-stale-listing')).toThrow(/stale: removed-article/)
  })

  test('rejects a stale article reference left in the article Atom feed', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const atomArticlePath = join(fixture.buildClientDir, 'atom', 'article')
    write(atomArticlePath, readFileSync(atomArticlePath, 'utf8').replace(
      '</feed>',
      '<entry><id>https://jeremiealcaraz.com/blog/removed-article/</id></entry></feed>',
    ))

    expect(() => packageRelease(fixture, 'static-stale-atom-article')).toThrow('article Atom feed article inventory mismatch')
  })

  test('rejects a stale article reference left in the global Atom feed while preserving non-article entries', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const atomIndexPath = join(fixture.buildClientDir, 'atom', 'index.xml')
    const withNowEntry = readFileSync(atomIndexPath, 'utf8').replace(
      '</feed>',
      '<entry><id>https://jeremiealcaraz.com/now/current/</id></entry></feed>',
    )
    write(atomIndexPath, withNowEntry)
    // A non-article entry alongside the exact current article set must pass.
    expect(() => packageRelease(fixture, 'static-now-entry')).not.toThrow()

    write(atomIndexPath, withNowEntry.replace(
      '</feed>',
      '<entry><id>https://jeremiealcaraz.com/blog/removed-article/</id></entry></feed>',
    ))
    expect(() => packageRelease(fixture, 'static-stale-atom-index')).toThrow('global Atom feed article inventory mismatch')
  })

  test('rejects a stale article reference left in the content sitemap', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const sitemapPath = join(fixture.buildClientDir, 'content-sitemap.xml')
    write(sitemapPath, readFileSync(sitemapPath, 'utf8').replace(
      '</urlset>',
      '<loc>https://jeremiealcaraz.com/blog/removed-article/</loc></urlset>',
    ))

    expect(() => packageRelease(fixture, 'static-stale-sitemap')).toThrow('content sitemap article inventory mismatch')
  })

  test('rejects a duplicated article reference in a discovery surface', () => {
    const fixture = createFixture()
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const sitemapPath = join(fixture.buildClientDir, 'content-sitemap.xml')
    write(sitemapPath, readFileSync(sitemapPath, 'utf8').replace(
      '</urlset>',
      `<loc>https://jeremiealcaraz.com/blog/${articles[0].slug}/</loc></urlset>`,
    ))

    expect(() => packageRelease(fixture, 'static-duplicate-sitemap')).toThrow(`duplicated: ${articles[0].slug}`)
  })

  test('rejects a discovery surface missing a current article', () => {
    const fixture = createFixture()
    const articles = [article(), article({ slug: 'second', title: 'Second article', themes: ['numerique'] })]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    const atomArticlePath = join(fixture.buildClientDir, 'atom', 'article')
    const entries = readFileSync(atomArticlePath, 'utf8')
    write(atomArticlePath, entries.replace(`<entry><id>https://jeremiealcaraz.com/blog/second/</id></entry>`, ''))

    expect(() => packageRelease(fixture, 'static-missing-atom-article')).toThrow('article Atom feed article inventory mismatch')
    expect(() => packageRelease(fixture, 'static-missing-atom-article')).toThrow('missing: second')
  })
})

describe('previous release integrity', () => {
  function buildPreviousRelease(fixture) {
    const articles = [article()]
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)
    const previousDir = join(fixture.root, 'static-previous')
    packageRelease(fixture, 'static-previous')

    // A second, independent build so the corrected release under test is not
    // itself mutated by editing the previous release's files.
    buildSourceRelease(fixture, articles)
    writeClientBuild(fixture, articles)

    return previousDir
  }

  test('rejects a previous release whose route manifest was edited after generation', () => {
    const fixture = createFixture()
    const previousDir = buildPreviousRelease(fixture)

    const routeManifestPath = join(previousDir, 'route-manifest.json')
    const routeManifest = JSON.parse(readFileSync(routeManifestPath, 'utf8'))
    routeManifest.routes.push({ path: 'blog/injected/index.html', bytes: 1, sha256: 'a'.repeat(64), kind: 'html', url: '/blog/injected/' })
    write(routeManifestPath, JSON.stringify(routeManifest, null, 2) + '\n')

    expect(() => packageRelease(fixture, 'static-tampered-route-manifest', previousDir))
      .toThrow('previous release route manifest checksum mismatch')
  })

  test('rejects a previous release with a forged release identity', () => {
    const fixture = createFixture()
    const previousDir = buildPreviousRelease(fixture)

    const releaseManifestPath = join(previousDir, 'manifest.json')
    const releaseManifest = JSON.parse(readFileSync(releaseManifestPath, 'utf8'))
    releaseManifest.releaseId = 'f'.repeat(64)
    write(releaseManifestPath, JSON.stringify(releaseManifest, null, 2) + '\n')

    expect(() => packageRelease(fixture, 'static-forged-release-id', previousDir))
      .toThrow('previous static release identity mismatch')
  })

  test('rejects a previous release whose manifest routes diverge from its route manifest', () => {
    const fixture = createFixture()
    const previousDir = buildPreviousRelease(fixture)

    const releaseManifestPath = join(previousDir, 'manifest.json')
    const releaseManifest = JSON.parse(readFileSync(releaseManifestPath, 'utf8'))
    releaseManifest.output.routes = []
    write(releaseManifestPath, JSON.stringify(releaseManifest, null, 2) + '\n')

    expect(() => packageRelease(fixture, 'static-diverged-routes', previousDir))
      .toThrow('previous release manifest routes do not match its route manifest')
  })

  function sha256(value) {
    return createHash('sha256').update(value).digest('hex')
  }

  function canonicalJsonForTest(value) {
    if (Array.isArray(value)) return `[${value.map(canonicalJsonForTest).join(',')}]`
    if (value && typeof value === 'object') {
      const entries = Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, child]) => `${JSON.stringify(key)}:${canonicalJsonForTest(child)}`)
      return `{${entries.join(',')}}`
    }
    return JSON.stringify(value)
  }

  // Recomputes routeManifestSha256 and releaseId the same way
  // content-static-release.ts does, so a tampered previous release can be
  // fully self-consistent again. This isolates the route path safety/
  // uniqueness check from the checksum/identity checks tested above — an
  // attacker who could forge both a matching checksum and identity (e.g. via
  // a hash collision) must still be rejected on unsafe or duplicated paths.
  function resignPreviousRelease(previousDir, mutateRoutes) {
    const routeManifestPath = join(previousDir, 'route-manifest.json')
    const releaseManifestPath = join(previousDir, 'manifest.json')
    const routeManifest = JSON.parse(readFileSync(routeManifestPath, 'utf8'))
    mutateRoutes(routeManifest)
    const routeManifestContent = JSON.stringify(routeManifest, null, 2) + '\n'
    write(routeManifestPath, routeManifestContent)

    const releaseManifest = JSON.parse(readFileSync(releaseManifestPath, 'utf8'))
    releaseManifest.output.routes = routeManifest.routes
    releaseManifest.output.removedRoutes = routeManifest.removedRoutes
    releaseManifest.output.routeManifestSha256 = sha256(routeManifestContent)
    const identity = {
      schemaVersion: releaseManifest.schemaVersion,
      sourceReleaseId: releaseManifest.sourceRelease.releaseId,
      rendererCommit: releaseManifest.renderer.commit,
      rendererContractSha256: releaseManifest.renderer.contractSha256,
      securityPolicyVersion: releaseManifest.security.policyVersion,
      generationCommand: releaseManifest.generation.command,
      generationMode: releaseManifest.generation.mode,
      previousReleaseId: releaseManifest.output.previousReleaseId,
      routes: releaseManifest.output.routes,
      removedRoutes: releaseManifest.output.removedRoutes,
      assets: releaseManifest.output.assets,
    }
    releaseManifest.releaseId = sha256(canonicalJsonForTest(identity))
    write(releaseManifestPath, JSON.stringify(releaseManifest, null, 2) + '\n')
  }

  test('rejects unsafe or duplicated route entries even when checksum and identity are resigned', () => {
    const fixtureUnsafe = createFixture()
    const previousUnsafeDir = buildPreviousRelease(fixtureUnsafe)
    resignPreviousRelease(previousUnsafeDir, (routeManifest) => {
      routeManifest.routes[0].path = '../../etc/passwd'
    })
    expect(() => packageRelease(fixtureUnsafe, 'static-unsafe-route', previousUnsafeDir))
      .toThrow(/not a safe relative path|not a canonical relative path/)

    const fixtureDuplicate = createFixture()
    const previousDuplicateDir = buildPreviousRelease(fixtureDuplicate)
    resignPreviousRelease(previousDuplicateDir, (routeManifest) => {
      routeManifest.routes.push({ ...routeManifest.routes[0] })
    })
    expect(() => packageRelease(fixtureDuplicate, 'static-duplicate-route', previousDuplicateDir))
      .toThrow(/contains duplicate (path|url)/)
  })

  test('accepts a legitimate previous release and computes exact removals', () => {
    const fixture = createFixture()
    const initialArticles = [
      article(),
      article({ slug: 'second', title: 'Second article', themes: ['numerique'] }),
    ]
    buildSourceRelease(fixture, initialArticles)
    writeClientBuild(fixture, initialArticles)
    const initial = packageRelease(fixture, 'static-initial-legit')

    const correctedArticles = [article()]
    buildSourceRelease(fixture, correctedArticles)
    writeClientBuild(fixture, correctedArticles)
    const corrected = packageRelease(fixture, 'static-corrected-legit', join(fixture.root, 'static-initial-legit'))

    expect(corrected.output.previousReleaseId).toBe(initial.releaseId)
    expect(corrected.output.removedRoutes).toContainEqual({
      path: 'blog/second/index.html',
      url: '/blog/second/',
    })
  })
})
