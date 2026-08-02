import { execFileSync } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { hostname as osHostname, tmpdir } from 'node:os'
import { basename, dirname, extname, join, normalize, relative, resolve, sep } from 'node:path'

import matter from 'gray-matter'

import { publishDirectoryAtomically } from './atomic-directory-publication.ts'
import {
  CONTENT_RELEASE_SCHEMA_VERSION,
  CONTENT_RELEASE_SECURITY_POLICY_VERSION,
  CONTENT_RENDERER_CONTRACT_VERSION,
  RENDERER_CONTRACT_PATHS as CANONICAL_SOURCE_RENDERER_CONTRACT_PATHS,
  type ContentReleaseFile,
  type ContentReleaseManifest,
} from './content-release.ts'

export const STATIC_CONTENT_RELEASE_SCHEMA_VERSION = '1.0.0'
export const STATIC_CONTENT_ROUTE_MANIFEST_SCHEMA_VERSION = '1.0.0'
export const STATIC_CONTENT_RENDERER_CONTRACT_VERSION = '1.0.0'

const COMMIT_RE = /^[0-9a-f]{40}$/
const TEXT_ASSET_EXTENSIONS = new Set(['.css', '.html', '.js', '.json', '.mjs', '.svg', '.xml'])
export const STATIC_RENDERER_CONTRACT_PATHS = [
  'apps/web/astro.config.ts',
  'apps/web/src/content/config.ts',
  'apps/web/src/content/collections/articles.ts',
  'apps/web/src/content/j12z-content-mirror.ts',
  'apps/web/src/content/normalize.ts',
  'apps/web/src/content/visibility.ts',
  'apps/web/src/features/blog/components/article-mdx-components.ts',
  'apps/web/src/features/blog/components/core-editorial-components.ts',
  'apps/web/src/features/blog/components/editorial-components-registry.ts',
  'apps/web/src/features/blog/rss/atomFeed.ts',
  'apps/web/src/lib/content.ts',
  'apps/web/src/pages/atom/article.ts',
  'apps/web/src/pages/atom/index.xml.ts',
  'apps/web/src/pages/blog/[slug].astro',
  'apps/web/src/pages/blog/index.astro',
  'apps/web/src/pages/categories/[category].astro',
  'apps/web/src/pages/categories/index.astro',
  'apps/web/src/pages/content-sitemap.xml.ts',
  'apps/web/src/pages/search-index.json.ts',
  'apps/web/src/pages/theme/[theme].astro',
  'packages/ui/src/organisms/MusicPlayer.astro',
] as const

export type StaticContentFile = {
  bytes: number
  path: string
  sha256: string
}

export type StaticContentRoute = StaticContentFile & {
  kind: 'atom' | 'html' | 'json' | 'xml'
  url: string
}

export type RemovedStaticContentRoute = {
  path: string
  url: string
}

export type StaticContentRouteManifest = {
  schemaVersion: string
  routes: StaticContentRoute[]
  removedRoutes: RemovedStaticContentRoute[]
}

export type StaticContentReleaseManifest = {
  schemaVersion: string
  releaseId: string
  sourceRelease: {
    releaseId: string
    schemaVersion: string
    repository: string
    commit: string
  }
  renderer: {
    repository: string
    commit: string
    contractVersion: string
    contractSha256: string
    contractPaths: string[]
  }
  security: {
    policyVersion: string
  }
  generation: {
    command: 'build-j12z-content-static-release'
    mode: 'astro-static'
  }
  output: {
    routeManifestPath: 'route-manifest.json'
    routeManifestSha256: string
    previousReleaseId: string | null
    routes: StaticContentRoute[]
    removedRoutes: RemovedStaticContentRoute[]
    assets: StaticContentFile[]
  }
}

export type PackageStaticContentReleaseOptions = {
  buildClientDir: string
  outputDir: string
  previousReleaseDir?: string
  rendererCommit: string
  rendererRoot: string
  sourceReleaseDir: string
}

export type RenderStaticContentReleaseOptions = Omit<PackageStaticContentReleaseOptions, 'buildClientDir'> & {
  keepWorkspace?: boolean
  pnpmBinary?: string
  rendererPageSet?: 'content' | 'full'
  workspaceParent?: string
}

export const RENDERER_WORKSPACE_LOCK_SCHEMA_VERSION = '1.0.0'
export const RENDERER_WORKSPACE_LOCK_METADATA_FILE = 'owner.json'

export type RendererWorkspaceLockMetadata = {
  schemaVersion: string
  createdAt: string
  hostname: string
  ownerToken: string
  pid: number
  workspaceKey: string
}

export type RendererWorkspaceLockOptions = {
  hostname?: string
  installSignalHandlers?: boolean
  isProcessAlive?: (pid: number) => boolean
  now?: () => Date
  ownerToken?: string
  pid?: number
}

export type RendererWorkspaceLock = {
  metadata: RendererWorkspaceLockMetadata
  path: string
  release: () => void
}

type ArticleDescriptor = {
  slug: string
  themes: string[]
  title: string
}

type ValidatedSourceRelease = {
  articles: ArticleDescriptor[]
  manifest: ContentReleaseManifest
}

function fail(message: string): never {
  throw new Error(`[content-static-release] ${message}`)
}

function isErrnoException(error: unknown, code: string): boolean {
  return error instanceof Error && 'code' in error && error.code === code
}

function defaultIsProcessAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    if (isErrnoException(error, 'ESRCH')) return false
    // EPERM means that the process exists but this user cannot signal it. Any
    // unknown liveness error must also fail closed rather than steal a lock.
    return true
  }
}

function parseRendererWorkspaceLock(path: string): RendererWorkspaceLockMetadata {
  const metadataPath = join(path, RENDERER_WORKSPACE_LOCK_METADATA_FILE)
  let value: unknown
  try {
    value = JSON.parse(readFileSync(metadataPath, 'utf8'))
  } catch (error) {
    fail(`renderer workspace lock is unreadable and must be inspected manually: ${path} (${error instanceof Error ? error.message : String(error)})`)
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(`renderer workspace lock metadata is invalid and must be inspected manually: ${path}`)
  }
  const metadata = value as Partial<RendererWorkspaceLockMetadata>
  if (
    metadata.schemaVersion !== RENDERER_WORKSPACE_LOCK_SCHEMA_VERSION
    || typeof metadata.createdAt !== 'string'
    || !Number.isFinite(Date.parse(metadata.createdAt))
    || typeof metadata.hostname !== 'string'
    || metadata.hostname.length === 0
    || typeof metadata.ownerToken !== 'string'
    || metadata.ownerToken.length === 0
    || !Number.isSafeInteger(metadata.pid)
    || (metadata.pid ?? 0) <= 0
    || typeof metadata.workspaceKey !== 'string'
    || metadata.workspaceKey.length === 0
  ) {
    fail(`renderer workspace lock metadata is invalid and must be inspected manually: ${path}`)
  }
  return metadata as RendererWorkspaceLockMetadata
}

export function acquireRendererWorkspaceLock(
  workspaceRoot: string,
  options: RendererWorkspaceLockOptions = {},
): RendererWorkspaceLock {
  const path = `${workspaceRoot}.lock`
  const currentHostname = options.hostname ?? osHostname()
  const currentPid = options.pid ?? process.pid
  const now = options.now ?? (() => new Date())
  const isProcessAlive = options.isProcessAlive ?? defaultIsProcessAlive
  const ownerToken = options.ownerToken ?? randomUUID()
  const metadata: RendererWorkspaceLockMetadata = {
    schemaVersion: RENDERER_WORKSPACE_LOCK_SCHEMA_VERSION,
    createdAt: now().toISOString(),
    hostname: currentHostname,
    ownerToken,
    pid: currentPid,
    workspaceKey: basename(workspaceRoot),
  }

  if (!Number.isSafeInteger(currentPid) || currentPid <= 0) fail(`renderer workspace lock PID is invalid: ${currentPid}`)
  if (!currentHostname) fail('renderer workspace lock hostname is empty')
  if (!ownerToken) fail('renderer workspace lock owner token is empty')

  // Prepare complete metadata outside the canonical lock path, then rename the
  // directory into place. Contenders therefore see either no lock or a fully
  // readable lock; they never observe the mkdir/write metadata gap.
  const pendingPath = `${path}.pending-${ownerToken}`
  mkdirSync(pendingPath, { recursive: false })
  try {
    writeFileSync(
      join(pendingPath, RENDERER_WORKSPACE_LOCK_METADATA_FILE),
      `${JSON.stringify(metadata, null, 2)}\n`,
      { flag: 'wx' },
    )

    for (;;) {
      try {
        renameSync(pendingPath, path)
        break
      } catch (error) {
        if (!isErrnoException(error, 'EEXIST') && !isErrnoException(error, 'ENOTEMPTY')) throw error
        const existing = parseRendererWorkspaceLock(path)
        const ageMs = Math.max(0, now().getTime() - Date.parse(existing.createdAt))
        const owner = `pid ${existing.pid} on ${existing.hostname}, created ${existing.createdAt}, age ${Math.round(ageMs / 1000)}s`
        if (existing.workspaceKey !== basename(workspaceRoot)) {
          fail(`renderer workspace lock identifies another workspace and must be inspected manually: ${workspaceRoot} (${owner})`)
        }
        if (existing.hostname !== currentHostname) {
          fail(`renderer workspace is locked by another host and must be inspected manually: ${workspaceRoot} (${owner})`)
        }
        if (isProcessAlive(existing.pid)) {
          fail(`renderer workspace is already in use: ${workspaceRoot} (${owner})`)
        }

        const stalePath = `${path}.stale-${ownerToken}`
        try {
          renameSync(path, stalePath)
        } catch (renameError) {
          if (isErrnoException(renameError, 'ENOENT')) continue
          throw renameError
        }
        console.error(`[content-static-release] reclaimed stale renderer workspace lock: ${path} (${owner})`)
        rmSync(stalePath, { recursive: true, force: true })
      }
    }
  } catch (error) {
    rmSync(pendingPath, { recursive: true, force: true })
    throw error
  }

  let released = false
  const signalHandlers = new Map<NodeJS.Signals, () => void>()
  const release = (): void => {
    if (released) return
    for (const [signal, handler] of signalHandlers) process.removeListener(signal, handler)
    signalHandlers.clear()
    if (!existsSync(path)) {
      released = true
      return
    }
    let existing: RendererWorkspaceLockMetadata
    try {
      existing = parseRendererWorkspaceLock(path)
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error))
      return
    }
    if (existing.ownerToken !== ownerToken) {
      console.error(`[content-static-release] refused to remove renderer workspace lock owned by another process: ${path}`)
      return
    }
    rmSync(path, { recursive: true, force: true })
    released = true
  }

  if (options.installSignalHandlers !== false) {
    for (const signal of ['SIGINT', 'SIGTERM'] as const) {
      const handler = (): void => {
        release()
        process.kill(process.pid, signal)
      }
      signalHandlers.set(signal, handler)
      process.once(signal, handler)
    }
  }

  return { metadata, path, release }
}

function sha256(value: string | Buffer): string {
  return createHash('sha256').update(value).digest('hex')
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, child]) => `${JSON.stringify(key)}:${canonicalJson(child)}`)
    return `{${entries.join(',')}}`
  }
  return JSON.stringify(value)
}

function readJson<T>(path: string): T {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as T
  } catch (error) {
    fail(`cannot read JSON ${path}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function assertCommit(value: string, label: string): void {
  if (!COMMIT_RE.test(value)) fail(`${label} must be a full lowercase 40-character Git SHA`)
}

function assertSafeRelativePath(path: string, label: string): void {
  if (!path || path.startsWith('/') || path.includes('\\')) fail(`${label} is not a safe relative path: ${JSON.stringify(path)}`)
  const normalized = normalize(path)
  if (normalized === '..' || normalized.startsWith(`..${sep}`) || normalized !== path) {
    fail(`${label} is not a canonical relative path: ${JSON.stringify(path)}`)
  }
}

function listFiles(root: string): string[] {
  const files: string[] = []

  function walk(current: string): void {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const fullPath = join(current, entry.name)
      if (entry.isDirectory()) walk(fullPath)
      else if (entry.isFile()) files.push(relative(root, fullPath).replaceAll('\\', '/'))
      else if (entry.isSymbolicLink()) fail(`symbolic links are not allowed in immutable artifacts: ${fullPath}`)
      else fail(`unsupported artifact entry: ${fullPath}`)
    }
  }

  walk(root)
  return files.sort((a, b) => a.localeCompare(b))
}

function fileMetadata(root: string, path: string): StaticContentFile {
  const content = readFileSync(join(root, path))
  return {
    path,
    bytes: content.byteLength,
    sha256: sha256(content),
  }
}

function fileMetadataMatches(actual: StaticContentFile, expected: ContentReleaseFile): boolean {
  return actual.path === expected.path && actual.bytes === expected.bytes && actual.sha256 === expected.sha256
}

function contractHash(root: string, paths: readonly string[]): string {
  const chunks: string[] = []
  for (const path of paths) {
    assertSafeRelativePath(path, 'renderer contract path')
    const fullPath = join(root, path)
    if (!existsSync(fullPath)) fail(`renderer contract file is missing: ${fullPath}`)
    chunks.push(`${path}\0${readFileSync(fullPath, 'utf8').replaceAll('\r\n', '\n')}\0`)
  }
  return sha256(chunks.join(''))
}

// The set of files that define renderer compatibility must never be trusted
// from the artifact being validated — a rewritten manifest could otherwise
// declare a reduced or empty contract, recompute a self-consistent hash and
// release ID, and bypass the intended compatibility boundary entirely. Only
// the canonical inventory exported by the source builder is authoritative.
function assertCanonicalSourceContractPaths(declaredPaths: unknown): void {
  if (!Array.isArray(declaredPaths) || declaredPaths.some((path) => typeof path !== 'string')) {
    fail('source release renderer contractPaths must be an array of strings')
  }
  const declared = declaredPaths as string[]
  const canonical: string[] = [...CANONICAL_SOURCE_RENDERER_CONTRACT_PATHS]

  if (new Set(declared).size !== declared.length) {
    fail('source release renderer contractPaths contains duplicate entries')
  }
  if (declared.length !== canonical.length || declared.some((path, index) => path !== canonical[index])) {
    const missing = canonical.filter((path) => !declared.includes(path))
    const unexpected = declared.filter((path) => !canonical.includes(path))
    fail(
      'source release renderer contractPaths does not match the canonical renderer contract inventory'
      + (missing.length > 0 ? `; missing: ${missing.join(', ')}` : '')
      + (unexpected.length > 0 ? `; unexpected: ${unexpected.join(', ')}` : '')
      + (missing.length === 0 && unexpected.length === 0 ? '; order does not match the canonical inventory' : ''),
    )
  }
}

function sourceReleaseIdentity(manifest: ContentReleaseManifest): unknown {
  return {
    schemaVersion: manifest.schemaVersion,
    sourceCommit: manifest.source.commit,
    rendererCommit: manifest.renderer.commit,
    rendererContractSha256: manifest.renderer.contractSha256,
    securityPolicyVersion: manifest.security.policyVersion,
    payloadFiles: manifest.payload.files,
    articles: manifest.payload.articles,
  }
}

function validateSourceRelease(
  sourceReleaseDir: string,
  rendererRoot: string,
  rendererCommit: string,
): ValidatedSourceRelease {
  const manifestPath = join(sourceReleaseDir, 'manifest.json')
  if (!existsSync(manifestPath)) fail(`source release manifest is missing: ${manifestPath}`)
  const manifest = readJson<ContentReleaseManifest>(manifestPath)

  if (manifest.schemaVersion !== CONTENT_RELEASE_SCHEMA_VERSION) {
    fail(`source release schema ${JSON.stringify(manifest.schemaVersion)} is unsupported; expected ${CONTENT_RELEASE_SCHEMA_VERSION}`)
  }
  if (manifest.security?.policyVersion !== CONTENT_RELEASE_SECURITY_POLICY_VERSION) {
    fail(`source release security policy ${JSON.stringify(manifest.security?.policyVersion)} is unsupported; expected ${CONTENT_RELEASE_SECURITY_POLICY_VERSION}`)
  }
  if (manifest.renderer?.contractVersion !== CONTENT_RENDERER_CONTRACT_VERSION) {
    fail(`source renderer contract ${JSON.stringify(manifest.renderer?.contractVersion)} is unsupported; expected ${CONTENT_RENDERER_CONTRACT_VERSION}`)
  }
  assertCommit(manifest.source?.commit, 'source release canonical commit')
  assertCommit(manifest.renderer?.commit, 'source release renderer commit')
  if (manifest.renderer.commit !== rendererCommit) {
    fail(`source release renderer commit ${manifest.renderer.commit} does not match requested renderer ${rendererCommit}`)
  }
  if (manifest.payload?.mirrorMode !== 'prod' || manifest.payload?.sourceExportMode !== 'public') {
    fail('source release must contain the public production mirror')
  }

  const expectedReleaseId = sha256(canonicalJson(sourceReleaseIdentity(manifest)))
  if (manifest.releaseId !== expectedReleaseId) {
    fail(`source release identity mismatch: expected ${expectedReleaseId}, received ${manifest.releaseId}`)
  }

  const rendererWebRoot = join(rendererRoot, 'apps', 'web')
  assertCanonicalSourceContractPaths(manifest.renderer.contractPaths)
  const actualSourceContract = contractHash(rendererWebRoot, CANONICAL_SOURCE_RENDERER_CONTRACT_PATHS)
  if (actualSourceContract !== manifest.renderer.contractSha256) {
    fail(`renderer contract mismatch: source release requires ${manifest.renderer.contractSha256}, actual renderer is ${actualSourceContract}`)
  }

  const payloadDir = join(sourceReleaseDir, 'payload')
  if (!existsSync(payloadDir)) fail(`source release payload is missing: ${payloadDir}`)
  const actualPayload = listFiles(payloadDir).map((path) => fileMetadata(payloadDir, path))
  const expectedPayload = [...manifest.payload.files].sort((a, b) => a.path.localeCompare(b.path))
  if (actualPayload.length !== expectedPayload.length) {
    fail(`source release payload file count mismatch: expected ${expectedPayload.length}, found ${actualPayload.length}`)
  }
  for (let index = 0; index < expectedPayload.length; index += 1) {
    const expected = expectedPayload[index]!
    assertSafeRelativePath(expected.path, 'source payload path')
    if (!fileMetadataMatches(actualPayload[index]!, expected)) {
      fail(`source release payload checksum mismatch for ${expected.path}`)
    }
  }

  const compiledDir = join(sourceReleaseDir, 'compiled', 'articles')
  const articles: ArticleDescriptor[] = []
  const slugs = new Set<string>()
  for (const article of manifest.payload.articles) {
    if (!article.slug || slugs.has(article.slug)) fail(`source release contains duplicate or empty article slug ${JSON.stringify(article.slug)}`)
    slugs.add(article.slug)
    assertSafeRelativePath(article.compiledPath, 'compiled article path')
    const compiledPath = join(sourceReleaseDir, article.compiledPath)
    if (!existsSync(compiledPath)) fail(`compiled article is missing: ${article.compiledPath}`)
    if (sha256(readFileSync(compiledPath)) !== article.compiledSha256) {
      fail(`compiled article checksum mismatch: ${article.compiledPath}`)
    }

    const sourcePath = join(payloadDir, 'articles', `${article.slug}.mdx`)
    if (!existsSync(sourcePath)) fail(`source article is missing from payload: articles/${article.slug}.mdx`)
    const source = readFileSync(sourcePath, 'utf8').replaceAll('\r\n', '\n')
    if (sha256(source) !== article.sourceSha256) fail(`source article checksum mismatch: articles/${article.slug}.mdx`)
    const parsed = matter(source)
    if (parsed.data.editorialStatus !== 'published' || parsed.data.draft !== false || parsed.data.exportMode !== 'public') {
      fail(`source article ${article.slug} is not a public published article`)
    }
    const themes = Array.isArray(parsed.data.themes)
      ? parsed.data.themes.filter((theme): theme is string => typeof theme === 'string')
      : []
    if (themes.length === 0) fail(`source article ${article.slug} has no canonical themes`)
    articles.push({ slug: article.slug, themes: [...new Set(themes)].sort(), title: article.title })
  }

  const compiledFiles = existsSync(compiledDir)
    ? listFiles(compiledDir).map((path) => `compiled/articles/${path}`)
    : []
  const expectedCompiled = manifest.payload.articles.map((article) => article.compiledPath).sort()
  if (canonicalJson(compiledFiles) !== canonicalJson(expectedCompiled)) {
    fail('compiled article inventory does not match the source release manifest')
  }

  return { manifest, articles: articles.sort((a, b) => a.slug.localeCompare(b.slug)) }
}

function copyPreservingLinks(source: string, target: string): void {
  cpSync(source, target, {
    recursive: true,
    dereference: false,
    verbatimSymlinks: true,
    filter: (entry) => !['.astro', '.cache', '.git', '.vite', 'dist', 'node_modules'].includes(basename(entry)),
  })
}

function pnpmEntriesWithAstroComponents(pnpmDir: string): Set<string> {
  const entries = new Set<string>()

  function walk(current: string, pnpmEntry: string): void {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue
      const fullPath = join(current, entry.name)
      if (entry.isFile()) {
        if (entry.name.endsWith('.astro')) entries.add(pnpmEntry)
      } else if (entry.isDirectory()) {
        walk(fullPath, pnpmEntry)
      }
    }
  }

  for (const entry of readdirSync(pnpmDir, { withFileTypes: true })) {
    if (entry.isDirectory()) walk(join(pnpmDir, entry.name), entry.name)
  }
  return entries
}

export function materializeStaticRendererPages(rendererRoot: string, workspaceRoot: string): void {
  const pagesPrefix = 'apps/web/src/pages/'
  const pagePaths = STATIC_RENDERER_CONTRACT_PATHS
    .filter((path) => path.startsWith(pagesPrefix))
    .map((path) => path.slice(pagesPrefix.length))
  const sourcePagesRoot = join(rendererRoot, 'apps', 'web', 'src', 'pages')
  const targetPagesRoot = join(workspaceRoot, 'apps', 'web', 'src', 'pages')

  if (existsSync(targetPagesRoot)) {
    chmodSync(dirname(targetPagesRoot), 0o755)
    makeDirectoriesWritable(targetPagesRoot)
  }
  rmSync(targetPagesRoot, { recursive: true, force: true })
  for (const pagePath of pagePaths) {
    const source = join(sourcePagesRoot, pagePath)
    if (!existsSync(source)) fail(`static renderer page is missing: ${pagePath}`)
    const target = join(targetPagesRoot, pagePath)
    mkdirSync(dirname(target), { recursive: true })
    cpSync(source, target, { dereference: false })
  }
}

function materializeDependencyFarm(rendererRoot: string, workspaceRoot: string): void {
  const sourceRootModules = realpathSync(join(rendererRoot, 'node_modules'))
  const targetRootModules = join(workspaceRoot, 'node_modules')
  const sourcePnpmDir = join(sourceRootModules, '.pnpm')
  const targetPnpmDir = join(targetRootModules, '.pnpm')
  if (!existsSync(sourcePnpmDir)) fail(`renderer PNPM closure is missing: ${sourcePnpmDir}`)
  mkdirSync(targetPnpmDir, { recursive: true })

  for (const entry of readdirSync(sourceRootModules, { withFileTypes: true })) {
    if (entry.name === '.pnpm') continue
    const source = join(sourceRootModules, entry.name)
    const target = join(targetRootModules, entry.name)
    cpSync(source, target, { recursive: true, dereference: false, verbatimSymlinks: true })
  }

  const localAstroEntries = pnpmEntriesWithAstroComponents(sourcePnpmDir)
  for (const entry of readdirSync(sourcePnpmDir, { withFileTypes: true })) {
    const source = join(sourcePnpmDir, entry.name)
    const target = join(targetPnpmDir, entry.name)
    if (entry.isDirectory()) {
      if (localAstroEntries.has(entry.name)) {
        cpSync(source, target, { recursive: true, dereference: false, verbatimSymlinks: true })
      } else {
        symlinkSync(source, target, 'dir')
      }
    } else if (entry.isSymbolicLink()) {
      symlinkSync(readlinkSync(source), target)
    } else if (entry.isFile()) {
      cpSync(source, target)
    }
  }

  const packagedWebModules = join(rendererRoot, 'apps', 'web', 'node_modules')
  const targetWebModules = join(workspaceRoot, 'apps', 'web', 'node_modules')
  if (!existsSync(packagedWebModules)) fail(`renderer web dependency closure is missing: ${packagedWebModules}`)
  const sourceWebModules = realpathSync(packagedWebModules)
  cpSync(sourceWebModules, targetWebModules, {
    recursive: true,
    dereference: false,
    verbatimSymlinks: true,
    filter: (entry) => !['.cache', '.vite'].includes(basename(entry)),
  })

  for (const parent of ['apps', 'packages']) {
    const sourceParent = join(rendererRoot, parent)
    const targetParent = join(workspaceRoot, parent)
    if (!existsSync(sourceParent) || !existsSync(targetParent)) continue
    for (const entry of readdirSync(sourceParent, { withFileTypes: true })) {
      if (!entry.isDirectory() || (parent === 'apps' && entry.name === 'web')) continue
      const sourceModules = join(sourceParent, entry.name, 'node_modules')
      const targetModules = join(targetParent, entry.name, 'node_modules')
      if (existsSync(sourceModules) && existsSync(dirname(targetModules)) && !existsSync(targetModules)) {
        symlinkSync(realpathSync(sourceModules), targetModules, 'dir')
      }
    }
  }
}

function makeDirectoriesWritable(root: string): void {
  chmodSync(root, 0o755)
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.isDirectory()) makeDirectoriesWritable(join(root, entry.name))
  }
}

function removeRendererWorkspace(root: string): void {
  if (!existsSync(root)) return
  makeDirectoriesWritable(root)
  rmSync(root, { recursive: true, force: true })
}

function materializeRendererWorkspace(
  rendererRoot: string,
  workspaceRoot: string,
  rendererPageSet: 'content' | 'full',
): string {
  for (const name of ['.npmrc', 'package.json', 'pnpm-workspace.yaml', 'tsconfig.base.json', 'tsconfig.build.json']) {
    const source = join(rendererRoot, name)
    if (existsSync(source)) cpSync(source, join(workspaceRoot, name), { dereference: false })
  }
  for (const directory of ['apps', 'packages', 'patches']) {
    const source = join(rendererRoot, directory)
    if (existsSync(source)) copyPreservingLinks(source, join(workspaceRoot, directory))
  }
  // Nix store sources are read-only. The parent directories must be writable
  // before pruning pages, adding dependency links or writing Astro output.
  makeDirectoriesWritable(workspaceRoot)
  if (rendererPageSet === 'content') materializeStaticRendererPages(rendererRoot, workspaceRoot)
  materializeDependencyFarm(rendererRoot, workspaceRoot)
  makeDirectoriesWritable(workspaceRoot)
  return join(workspaceRoot, 'apps', 'web')
}

function routeUrl(path: string): string {
  if (path.endsWith('/index.html')) return `/${path.slice(0, -'index.html'.length)}`
  if (path === 'blog/index.html' || path === 'categories/index.html') return `/${path.slice(0, -'index.html'.length)}`
  return `/${path}`
}

function routeKind(path: string): StaticContentRoute['kind'] {
  if (path.endsWith('.html')) return 'html'
  if (path.endsWith('.json')) return 'json'
  if (path.endsWith('.xml')) return 'xml'
  return 'atom'
}

function collectRoutePaths(clientDir: string, articles: ArticleDescriptor[]): string[] {
  const required = [
    'blog/index.html',
    'categories/index.html',
    'search-index.json',
    'atom/article',
    'atom/index.xml',
    'content-sitemap.xml',
  ]
  for (const path of required) {
    if (!existsSync(join(clientDir, path))) fail(`required static content route is missing: ${path}`)
  }

  const expectedArticleRoutes = articles.map((article) => `blog/${article.slug}/index.html`).sort()
  const actualArticleRoutes = existsSync(join(clientDir, 'blog'))
    ? listFiles(join(clientDir, 'blog')).map((path) => `blog/${path}`).filter((path) => path !== 'blog/index.html').sort()
    : []
  if (canonicalJson(actualArticleRoutes) !== canonicalJson(expectedArticleRoutes)) {
    fail(`article route inventory mismatch: expected ${expectedArticleRoutes.join(', ')}, found ${actualArticleRoutes.join(', ')}`)
  }

  const categoryPaths = listFiles(join(clientDir, 'categories'))
    .map((path) => `categories/${path}`)
    .filter((path) => path.endsWith('/index.html'))
  const expectedCategories = [...new Set(articles.flatMap((article) => article.themes))].sort()
  const actualCategories = categoryPaths
    .filter((path) => path !== 'categories/index.html')
    .map((path) => path.split('/')[1]!)
    .sort()
  if (canonicalJson(actualCategories) !== canonicalJson(expectedCategories)) {
    fail(`category route inventory mismatch: expected ${expectedCategories.join(', ')}, found ${actualCategories.join(', ')}`)
  }

  if (!existsSync(join(clientDir, 'theme'))) fail('theme route directory is missing')
  const themePaths = listFiles(join(clientDir, 'theme'))
    .map((path) => `theme/${path}`)
    .filter((path) => path.endsWith('/index.html'))
  const actualThemes = new Set(themePaths.map((path) => path.split('/')[1]!))
  for (const category of expectedCategories) {
    if (!actualThemes.has(category)) fail(`theme route is missing for published article theme ${category}`)
  }

  return [...new Set([...required, ...expectedArticleRoutes, ...categoryPaths, ...themePaths])]
    .sort((a, b) => a.localeCompare(b))
}

// Article slug reference patterns per discovery surface. Each pattern anchors
// on the exact /blog/<slug> path shape produced by that surface so nested
// asset paths (e.g. /blog/<slug>/cover.webp) and non-article entries (e.g.
// /now/<slug>/ in the global Atom feed) are never mistaken for article refs.
const BLOG_LISTING_HREF_RE = /href="\/blog\/([a-z0-9][a-z0-9-]*)\/?"/g
const ATOM_ARTICLE_ID_RE = /<id>https:\/\/[^<]*\/blog\/([a-z0-9][a-z0-9-]*)\/<\/id>/g
const SITEMAP_ARTICLE_LOC_RE = /<loc>https:\/\/[^<]*\/blog\/([a-z0-9][a-z0-9-]*)\/<\/loc>/g

function extractArticleSlugs(content: string, pattern: RegExp): string[] {
  return [...content.matchAll(pattern)].map((match) => match[1]!)
}

function assertExactArticleSet(surface: string, actualSlugs: string[], expectedSlugs: string[]): void {
  const actual = [...actualSlugs].sort((a, b) => a.localeCompare(b))
  if (canonicalJson(actual) !== canonicalJson(expectedSlugs)) {
    const stale = actual.filter((slug) => !expectedSlugs.includes(slug))
    const missing = expectedSlugs.filter((slug) => !actual.includes(slug))
    const duplicated = actual.filter((slug, index) => actual.indexOf(slug) !== index)
    fail(
      `${surface} article inventory mismatch: expected [${expectedSlugs.join(', ')}], found [${actual.join(', ')}]`
      + (stale.length > 0 ? `; stale: ${[...new Set(stale)].join(', ')}` : '')
      + (missing.length > 0 ? `; missing: ${missing.join(', ')}` : '')
      + (duplicated.length > 0 ? `; duplicated: ${[...new Set(duplicated)].join(', ')}` : ''),
    )
  }
}

function validateDiscoveryOutputs(clientDir: string, articles: ArticleDescriptor[]): void {
  const expectedSlugs = articles.map((article) => article.slug).sort()
  const search = readJson<Array<{ id?: string; kind?: string }>>(join(clientDir, 'search-index.json'))
  const searchSlugs = search
    .filter((record) => record.kind === 'article' && typeof record.id === 'string')
    .map((record) => record.id!)
    .sort()
  if (canonicalJson(searchSlugs) !== canonicalJson(expectedSlugs)) {
    fail(`search article inventory mismatch: expected ${expectedSlugs.join(', ')}, found ${searchSlugs.join(', ')}`)
  }

  const blogIndex = readFileSync(join(clientDir, 'blog', 'index.html'), 'utf8')
  const atomArticle = readFileSync(join(clientDir, 'atom', 'article'), 'utf8')
  const atomIndex = readFileSync(join(clientDir, 'atom', 'index.xml'), 'utf8')
  const sitemap = readFileSync(join(clientDir, 'content-sitemap.xml'), 'utf8')

  // Every discovery surface must contain exactly the current article set: no
  // stale/removed article survives in a listing, feed or sitemap, and no
  // article is duplicated or silently missing.
  assertExactArticleSet('blog listing', extractArticleSlugs(blogIndex, BLOG_LISTING_HREF_RE), expectedSlugs)
  assertExactArticleSet('article Atom feed', extractArticleSlugs(atomArticle, ATOM_ARTICLE_ID_RE), expectedSlugs)
  assertExactArticleSet('global Atom feed', extractArticleSlugs(atomIndex, ATOM_ARTICLE_ID_RE), expectedSlugs)
  assertExactArticleSet('content sitemap', extractArticleSlugs(sitemap, SITEMAP_ARTICLE_LOC_RE), expectedSlugs)

  for (const article of articles) {
    const html = readFileSync(join(clientDir, 'blog', article.slug, 'index.html'), 'utf8')
    if (!html.includes(article.title)) fail(`static article route ${article.slug} does not contain its title`)
  }
}

function normalizeAssetReference(reference: string): string | null {
  const trimmed = reference.trim().replace(/^['"]|['"]$/g, '')
  if (!trimmed || trimmed.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith('#')) return null
  const withoutSuffix = trimmed.split('#', 1)[0]!.split('?', 1)[0]!
  if (!withoutSuffix.startsWith('/') && !withoutSuffix.startsWith('./') && !withoutSuffix.startsWith('../')) return null
  try {
    return decodeURIComponent(withoutSuffix)
  } catch {
    fail(`asset reference is not valid percent-encoding: ${reference}`)
  }
}

function referencedPaths(content: string): string[] {
  const references = new Set<string>()
  const patterns = [
    /(?:src|href|content)\s*=\s*["']([^"']+)["']/gi,
    /url\(\s*([^)]+?)\s*\)/gi,
    /["']((?:\/|\.\.\/|\.\/)[^"'\s<>()]+)["']/g,
  ]
  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern)) {
      const reference = match[1]
      if (reference) references.add(reference)
    }
  }
  return [...references]
}

function looksLikeRequiredAsset(reference: string, fromPath: string): boolean {
  if (reference.startsWith('/_astro/') || reference.startsWith('/covers/') || reference.startsWith('/generated/') || reference.startsWith('/fonts/')) return true
  if (reference === '/favicon.ico' || reference === '/favicon.svg') return true
  if ((reference.startsWith('./') || reference.startsWith('../')) && fromPath.startsWith('_astro/')) return true
  return false
}

function resolveBuildReference(clientDir: string, fromPath: string, reference: string): string | null {
  const normalizedReference = normalizeAssetReference(reference)
  if (!normalizedReference || normalizedReference === '/' || normalizedReference.endsWith('/')) return null
  const candidate = normalizedReference.startsWith('/')
    ? normalizedReference.slice(1)
    : normalize(join(dirname(fromPath), normalizedReference)).replaceAll('\\', '/')
  if (normalizedReference.startsWith('/') && !looksLikeRequiredAsset(normalizedReference, fromPath) && !extname(candidate)) {
    return null
  }
  if (!candidate || candidate === '..' || candidate.startsWith('../')) {
    fail(`asset reference escapes the build root from ${fromPath}: ${reference}`)
  }
  const fullPath = join(clientDir, candidate)
  if (!existsSync(fullPath) || !statSync(fullPath).isFile()) {
    if (looksLikeRequiredAsset(normalizedReference, fromPath)) {
      fail(`referenced asset is missing from the Astro build: ${normalizedReference} (from ${fromPath})`)
    }
    return null
  }
  return candidate
}

function collectAssets(clientDir: string, routePaths: string[]): string[] {
  const routeSet = new Set(routePaths)
  const assets = new Set<string>()
  const queue = [...routePaths]
  const scanned = new Set<string>()

  while (queue.length > 0) {
    const current = queue.shift()!
    if (scanned.has(current)) continue
    scanned.add(current)
    const extension = extname(current).toLowerCase()
    if (!TEXT_ASSET_EXTENSIONS.has(extension) && !current.startsWith('atom/')) continue
    const content = readFileSync(join(clientDir, current), 'utf8')
    for (const reference of referencedPaths(content)) {
      const resolvedPath = resolveBuildReference(clientDir, current, reference)
      if (!resolvedPath || routeSet.has(resolvedPath) || assets.has(resolvedPath)) continue
      assets.add(resolvedPath)
      queue.push(resolvedPath)
    }
  }

  return [...assets].sort((a, b) => a.localeCompare(b))
}

// Mirrors the identity object built at generation time in
// packageStaticContentRelease, but reconstructed from a previous release's
// own manifest fields. routes/removedRoutes come from route-manifest.json
// (the file whose checksum is independently verified below); assets and the
// remaining provenance fields come from manifest.json's output section.
function previousReleaseIdentity(
  routeManifest: StaticContentRouteManifest,
  releaseManifest: StaticContentReleaseManifest,
): unknown {
  return {
    schemaVersion: releaseManifest.schemaVersion,
    sourceReleaseId: releaseManifest.sourceRelease?.releaseId,
    rendererCommit: releaseManifest.renderer?.commit,
    rendererContractSha256: releaseManifest.renderer?.contractSha256,
    securityPolicyVersion: releaseManifest.security?.policyVersion,
    generationCommand: releaseManifest.generation?.command,
    generationMode: releaseManifest.generation?.mode,
    previousReleaseId: releaseManifest.output?.previousReleaseId ?? null,
    routes: routeManifest.routes,
    removedRoutes: routeManifest.removedRoutes,
    assets: releaseManifest.output?.assets,
  }
}

function assertSafeAndUniqueRoutes(label: string, routes: ReadonlyArray<{ path: unknown; url: unknown }>): void {
  const seenPaths = new Set<string>()
  const seenUrls = new Set<string>()
  for (const route of routes) {
    if (typeof route.path !== 'string') fail(`${label} entry is missing a path`)
    if (typeof route.url !== 'string' || !route.url.startsWith('/')) {
      fail(`${label} entry has an unsafe url: ${JSON.stringify(route.url)}`)
    }
    assertSafeRelativePath(route.path, `${label} path`)
    if (seenPaths.has(route.path)) fail(`${label} contains duplicate path ${JSON.stringify(route.path)}`)
    if (seenUrls.has(route.url)) fail(`${label} contains duplicate url ${JSON.stringify(route.url)}`)
    seenPaths.add(route.path)
    seenUrls.add(route.url)
  }
}

function previousRelease(previousReleaseDir?: string): { releaseId: string | null; routes: StaticContentRoute[] } {
  if (!previousReleaseDir) return { releaseId: null, routes: [] }
  const root = resolve(previousReleaseDir)
  const routeManifestPath = join(root, 'route-manifest.json')
  const releaseManifestPath = join(root, 'manifest.json')
  if (!existsSync(routeManifestPath)) fail(`previous release route manifest is missing: ${routeManifestPath}`)
  if (!existsSync(releaseManifestPath)) fail(`previous release manifest is missing: ${releaseManifestPath}`)

  // Read the raw route-manifest content once so the checksum below is
  // computed over exactly the bytes on disk, not a re-serialization of the
  // parsed structure.
  const routeManifestRaw = readFileSync(routeManifestPath, 'utf8')
  const routeManifest = JSON.parse(routeManifestRaw) as StaticContentRouteManifest
  const releaseManifest = readJson<StaticContentReleaseManifest>(releaseManifestPath)

  if (
    routeManifest.schemaVersion !== STATIC_CONTENT_ROUTE_MANIFEST_SCHEMA_VERSION
    || !Array.isArray(routeManifest.routes)
    || !Array.isArray(routeManifest.removedRoutes)
  ) {
    fail(`previous release route manifest has unsupported schema ${JSON.stringify(routeManifest.schemaVersion)}`)
  }
  if (
    releaseManifest.schemaVersion !== STATIC_CONTENT_RELEASE_SCHEMA_VERSION
    || !releaseManifest.releaseId
    || !releaseManifest.output
    || !Array.isArray(releaseManifest.output.assets)
    || !Array.isArray(releaseManifest.output.routes)
    || !Array.isArray(releaseManifest.output.removedRoutes)
  ) {
    fail(`previous static release has unsupported schema ${JSON.stringify(releaseManifest.schemaVersion)}`)
  }

  // The route manifest is the file infra reads to compute a targeted purge.
  // Its checksum must match what the release manifest committed to at
  // generation time — a route-manifest.json edited after the fact, even
  // without touching manifest.json, must be rejected.
  const actualRouteManifestSha256 = sha256(routeManifestRaw)
  if (actualRouteManifestSha256 !== releaseManifest.output.routeManifestSha256) {
    fail(
      `previous release route manifest checksum mismatch: expected ${releaseManifest.output.routeManifestSha256}, `
      + `actual ${actualRouteManifestSha256}`,
    )
  }

  // manifest.json's output.routes/removedRoutes are supposed to be identical
  // to route-manifest.json's routes/removedRoutes — both are written from the
  // same in-memory data at generation time. Require that agreement instead of
  // silently trusting whichever copy happens to be read.
  if (canonicalJson(releaseManifest.output.routes) !== canonicalJson(routeManifest.routes)) {
    fail('previous release manifest routes do not match its route manifest')
  }
  if (canonicalJson(releaseManifest.output.removedRoutes) !== canonicalJson(routeManifest.removedRoutes)) {
    fail('previous release manifest removedRoutes do not match its route manifest')
  }

  // Recompute the previous release's own identity the same way it was
  // computed when it was generated. A manifest whose declared releaseId does
  // not match its own recomputed content must never be trusted, the same
  // principle already enforced for the source release in validateSourceRelease.
  const expectedReleaseId = sha256(canonicalJson(previousReleaseIdentity(routeManifest, releaseManifest)))
  if (releaseManifest.releaseId !== expectedReleaseId) {
    fail(`previous static release identity mismatch: expected ${expectedReleaseId}, received ${releaseManifest.releaseId}`)
  }

  assertSafeAndUniqueRoutes('previous release route', routeManifest.routes)
  assertSafeAndUniqueRoutes('previous release removed route', routeManifest.removedRoutes)

  return { releaseId: releaseManifest.releaseId, routes: routeManifest.routes }
}

export function packageStaticContentRelease(options: PackageStaticContentReleaseOptions): StaticContentReleaseManifest {
  const buildClientDir = resolve(options.buildClientDir)
  const outputDir = resolve(options.outputDir)
  const rendererRoot = resolve(options.rendererRoot)
  const sourceReleaseDir = resolve(options.sourceReleaseDir)
  assertCommit(options.rendererCommit, 'renderer commit')
  if (!existsSync(buildClientDir)) fail(`Astro client build does not exist: ${buildClientDir}`)

  const source = validateSourceRelease(sourceReleaseDir, rendererRoot, options.rendererCommit)
  const routePaths = collectRoutePaths(buildClientDir, source.articles)
  validateDiscoveryOutputs(buildClientDir, source.articles)
  const assetPaths = collectAssets(buildClientDir, routePaths)
  const rendererContractSha256 = contractHash(rendererRoot, STATIC_RENDERER_CONTRACT_PATHS)
  const previous = previousRelease(options.previousReleaseDir)
  let completedManifest: StaticContentReleaseManifest | null = null

  publishDirectoryAtomically(outputDir, (stagingDir) => {
    const publicDir = join(stagingDir, 'public')
    mkdirSync(publicDir, { recursive: true })
    for (const path of [...routePaths, ...assetPaths]) {
      const target = join(publicDir, path)
      mkdirSync(dirname(target), { recursive: true })
      cpSync(join(buildClientDir, path), target, { dereference: false })
    }

    const routes: StaticContentRoute[] = routePaths.map((path) => ({
      ...fileMetadata(publicDir, path),
      kind: routeKind(path),
      url: routeUrl(path),
    }))
    const currentUrls = new Set(routes.map((route) => route.url))
    const removedRoutes = previous.routes
      .filter((route) => !currentUrls.has(route.url))
      .map(({ path, url }) => ({ path, url }))
      .sort((a, b) => a.url.localeCompare(b.url))
    const routeManifest: StaticContentRouteManifest = {
      schemaVersion: STATIC_CONTENT_ROUTE_MANIFEST_SCHEMA_VERSION,
      routes,
      removedRoutes,
    }
    const routeManifestContent = JSON.stringify(routeManifest, null, 2) + '\n'
    writeFileSync(join(stagingDir, 'route-manifest.json'), routeManifestContent)

    const assets = assetPaths.map((path) => fileMetadata(publicDir, path))
    const identity = {
      schemaVersion: STATIC_CONTENT_RELEASE_SCHEMA_VERSION,
      sourceReleaseId: source.manifest.releaseId,
      rendererCommit: options.rendererCommit,
      rendererContractSha256,
      securityPolicyVersion: source.manifest.security.policyVersion,
      generationCommand: 'build-j12z-content-static-release',
      generationMode: 'astro-static',
      previousReleaseId: previous.releaseId,
      routes,
      removedRoutes,
      assets,
    }
    completedManifest = {
      schemaVersion: STATIC_CONTENT_RELEASE_SCHEMA_VERSION,
      releaseId: sha256(canonicalJson(identity)),
      sourceRelease: {
        releaseId: source.manifest.releaseId,
        schemaVersion: source.manifest.schemaVersion,
        repository: source.manifest.source.repository,
        commit: source.manifest.source.commit,
      },
      renderer: {
        repository: source.manifest.renderer.repository,
        commit: options.rendererCommit,
        contractVersion: STATIC_CONTENT_RENDERER_CONTRACT_VERSION,
        contractSha256: rendererContractSha256,
        contractPaths: [...STATIC_RENDERER_CONTRACT_PATHS],
      },
      security: {
        policyVersion: source.manifest.security.policyVersion,
      },
      generation: {
        command: 'build-j12z-content-static-release',
        mode: 'astro-static',
      },
      output: {
        routeManifestPath: 'route-manifest.json',
        routeManifestSha256: sha256(routeManifestContent),
        previousReleaseId: previous.releaseId,
        routes,
        removedRoutes,
        assets,
      },
    }
    writeFileSync(join(stagingDir, 'manifest.json'), JSON.stringify(completedManifest, null, 2) + '\n')
  })

  if (!completedManifest) fail('static content release completed without a manifest')
  return completedManifest
}

export function renderStaticContentRelease(options: RenderStaticContentReleaseOptions): StaticContentReleaseManifest {
  const rendererRoot = resolve(options.rendererRoot)
  const sourceReleaseDir = resolve(options.sourceReleaseDir)
  const workspaceParent = resolve(options.workspaceParent ?? tmpdir())
  mkdirSync(workspaceParent, { recursive: true })
  // Astro hashes source paths into scoped CSS and client asset identities. Use
  // one stable path per immutable input pair instead of a random temp name.
  const source = validateSourceRelease(sourceReleaseDir, rendererRoot, options.rendererCommit)
  const workspaceKey = sha256(`${source.manifest.releaseId}\0${options.rendererCommit}`).slice(0, 24)
  const workspaceBase = join(workspaceParent, 'j12z-static-renderer')
  const workspaceRoot = join(workspaceBase, workspaceKey)
  mkdirSync(workspaceBase, { recursive: true })
  const workspaceLock = acquireRendererWorkspaceLock(workspaceRoot)

  try {
    removeRendererWorkspace(workspaceRoot)
    mkdirSync(workspaceRoot, { recursive: true })
    const cacheDir = join(workspaceRoot, 'cache')

    // The dependency farm copies only packages containing .astro files; the
    // rest of the warm PNPM closure remains immutable and symlinked.
    const rendererWebRoot = materializeRendererWorkspace(
      rendererRoot,
      workspaceRoot,
      options.rendererPageSet ?? 'content',
    )
    const buildDir = join(rendererWebRoot, '.j12z-static-build')

    execFileSync(options.pnpmBinary ?? 'pnpm', [
      '--dir', rendererWebRoot,
      'exec', 'astro', 'build',
      '--outDir', buildDir,
    ], {
      cwd: workspaceRoot,
      env: {
        ...process.env,
        CI: 'true',
        J12Z_CONTENT_MIRROR: 'prod',
        J12Z_CONTENT_RELEASE_PAYLOAD: join(sourceReleaseDir, 'payload'),
        J12Z_CONTENT_RENDER_CACHE_ROOT: cacheDir,
        J12Z_CONTENT_STATIC_RENDER: '1',
        NODE_ENV: 'production',
      },
      stdio: 'inherit',
    })

    const clientDir = existsSync(join(buildDir, 'client')) ? join(buildDir, 'client') : buildDir
    return packageStaticContentRelease({
      ...options,
      buildClientDir: clientDir,
      rendererRoot,
      sourceReleaseDir,
    })
  } finally {
    if (options.keepWorkspace) {
      console.error(`[content-static-release] kept renderer workspace: ${workspaceRoot}`)
    } else {
      removeRendererWorkspace(workspaceRoot)
    }
    workspaceLock.release()
  }
}
