import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import matter from 'gray-matter'

import { editorialComponentsRegistry } from '../src/features/blog/components/editorial-components-registry.ts'
import { publishDirectoryAtomically } from './atomic-directory-publication.ts'
import {
  assertSafeContentReleaseFrontmatter,
  contentReleaseSafetyPlugin,
} from './content-release-safety.ts'

// @mdx-js/mdx is an explicit dependency of the pinned @astrojs/mdx integration.
// Resolve it from that integration so this builder reuses the existing Web
// dependency closure instead of invalidating PNPM installation for one tool.
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const ASTRO_MDX_PACKAGE_JSON = realpathSync(join(SCRIPT_DIR, '..', 'node_modules', '@astrojs', 'mdx', 'package.json'))
const requireFromAstroMdx = createRequire(ASTRO_MDX_PACKAGE_JSON)
const mdxModulePath = requireFromAstroMdx.resolve('@mdx-js/mdx')
const { compileSync } = await import(pathToFileURL(mdxModulePath).href)

export const CONTENT_RELEASE_SCHEMA_VERSION = '1.1.0'
export const CONTENT_RENDERER_CONTRACT_VERSION = '1.1.0'
export const CONTENT_RELEASE_SECURITY_POLICY_VERSION = '1.0.0'

const COMMIT_RE = /^[0-9a-f]{40}$/
const ARTICLE_EXTENSION_RE = /\.mdx?$/
const COMPONENT_RE = /<([A-Z][A-Za-z0-9.]*)\b/g
const IMPORT_RE = /^\s*import[\s\S]*?from\s+['"]([^'"]+)['"];?\s*$/gm
const ALLOWED_IMPORTS = new Set([
  '@/features/blog/components/core-editorial-components',
])
// Canonical source renderer contract inventory. This is the single source of
// truth for which files define renderer compatibility for a source release.
// Consumers (the static SSG renderer) must compare a manifest's declared
// contractPaths against this list with exact equality before trusting any
// hash computed over it — the manifest itself must never be the source of
// truth for which paths belong to the contract.
export const RENDERER_CONTRACT_PATHS = [
  'astro.config.ts',
  'scripts/content-release-safety.ts',
  'src/content/collections/articles.ts',
  'src/content/j12z-content-mirror.ts',
  'src/features/blog/components/article-mdx-components.ts',
  'src/features/blog/components/core-editorial-components.ts',
  'src/features/blog/components/editorial-components-registry.ts',
  'src/pages/blog/[slug].astro',
] as const

export type ContentReleaseFile = {
  bytes: number
  path: string
  sha256: string
}

export type ContentReleaseArticle = {
  compiledFormat: 'mdx-function-body'
  compiledPath: string
  compiledSha256: string
  slug: string
  sourcePath: string
  sourceSha256: string
  title: string
}

export type ContentReleaseManifest = {
  schemaVersion: string
  releaseId: string
  source: {
    repository: string
    commit: string
    exportSchemaVersion: string
    exportGeneratedAt: string | null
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
  payload: {
    mirrorMode: 'prod'
    sourceExportMode: 'public'
    files: ContentReleaseFile[]
    articles: ContentReleaseArticle[]
  }
}

type GeneratedMirrorManifest = {
  mirrorMode?: string
  sourceSchemaVersion?: string
  sourceExportMode?: string
  sourceGeneratedAt?: string
}

export type BuildContentReleaseOptions = {
  inputDir: string
  outputDir: string
  rendererCommit: string
  rendererRoot: string
  sourceCommit: string
  sourceRepository?: string
  rendererRepository?: string
}

function fail(message: string): never {
  throw new Error(`[content-release] ${message}`)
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

function listFiles(root: string): string[] {
  const files: string[] = []

  function walk(current: string): void {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const fullPath = join(current, entry.name)
      if (entry.isDirectory()) walk(fullPath)
      else if (entry.isFile()) files.push(relative(root, fullPath).replaceAll('\\', '/'))
      else fail(`unsupported payload entry: ${fullPath}`)
    }
  }

  walk(root)
  return files.sort((a, b) => a.localeCompare(b))
}

function fileMetadata(root: string, path: string): ContentReleaseFile {
  const fullPath = join(root, path)
  const content = readFileSync(fullPath)
  return {
    path,
    bytes: statSync(fullPath).size,
    sha256: sha256(content),
  }
}

function rendererContract(rendererRoot: string): { hash: string; paths: string[] } {
  const chunks: string[] = []

  for (const path of RENDERER_CONTRACT_PATHS) {
    const fullPath = join(rendererRoot, path)
    if (!existsSync(fullPath)) fail(`renderer contract file is missing: ${fullPath}`)
    chunks.push(`${path}\0${readFileSync(fullPath, 'utf8').replaceAll('\r\n', '\n')}\0`)
  }

  return { hash: sha256(chunks.join('')), paths: [...RENDERER_CONTRACT_PATHS] }
}

function assertMirrorManifest(inputDir: string): GeneratedMirrorManifest {
  const path = join(inputDir, 'manifest.json')
  if (!existsSync(path)) fail(`generated mirror manifest is missing: ${path}`)
  const manifest = readJson<GeneratedMirrorManifest>(path)

  if (manifest.mirrorMode !== 'prod') fail(`refusing mirrorMode ${JSON.stringify(manifest.mirrorMode)}; expected "prod"`)
  if (manifest.sourceExportMode !== 'public') {
    fail(`refusing sourceExportMode ${JSON.stringify(manifest.sourceExportMode)}; expected "public"`)
  }
  if (!manifest.sourceSchemaVersion) fail('generated mirror manifest is missing sourceSchemaVersion')

  return manifest
}

function allowedComponents(): Set<string> {
  return new Set(
    editorialComponentsRegistry
      .filter((item) => item.type === 'core')
      .map((item) => item.component),
  )
}

function assertAllowedImports(source: string, path: string): void {
  for (const match of source.matchAll(IMPORT_RE)) {
    const moduleName = match[1]
    if (moduleName && !ALLOWED_IMPORTS.has(moduleName)) {
      fail(`${path} imports unsupported module ${JSON.stringify(moduleName)}`)
    }
  }
}

function assertAllowedComponents(source: string, path: string, allowed: Set<string>): void {
  const used = new Set<string>()
  for (const match of source.matchAll(COMPONENT_RE)) {
    const component = match[1]?.split('.')[0]
    if (component) used.add(component)
  }

  const unsupported = [...used].filter((component) => !allowed.has(component)).sort()
  if (unsupported.length > 0) fail(`${path} uses unsupported MDX components: ${unsupported.join(', ')}`)
}

function compileArticle(
  sourcePath: string,
  compiledPath: string,
  allowed: Set<string>,
): ContentReleaseArticle {
  const source = readFileSync(sourcePath, 'utf8').replaceAll('\r\n', '\n')
  const parsed = matter(source)
  const relSource = basename(sourcePath)

  if (parsed.data.editorialStatus !== 'published') {
    fail(`${relSource} has editorialStatus ${JSON.stringify(parsed.data.editorialStatus)}; expected "published"`)
  }
  if (parsed.data.draft !== false) fail(`${relSource} must set draft: false`)
  if (parsed.data.exportMode !== 'public') fail(`${relSource} must set exportMode: public`)
  if (parsed.data.bodyFormat !== 'mdx-j12zdotcom') fail(`${relSource} must use bodyFormat: mdx-j12zdotcom`)
  if (!parsed.data.title || typeof parsed.data.title !== 'string') fail(`${relSource} is missing a title`)
  if (!parsed.data.sourcePath || typeof parsed.data.sourcePath !== 'string') fail(`${relSource} is missing sourcePath provenance`)

  assertSafeContentReleaseFrontmatter(parsed.data, relSource)
  assertAllowedImports(parsed.content, relSource)
  assertAllowedComponents(parsed.content, relSource, allowed)

  // Core imports are authoring compatibility syntax. The production renderer
  // injects these components, so the release stores a portable MDX function
  // body instead of unresolved repository aliases.
  const compilableBody = parsed.content.replace(IMPORT_RE, '').trimStart()

  let compiled: string
  try {
    const result = compileSync(compilableBody, {
      development: false,
      format: 'mdx',
      jsx: false,
      outputFormat: 'function-body',
      remarkPlugins: [contentReleaseSafetyPlugin({ path: relSource })],
    })
    compiled = String(result.value).replaceAll('\r\n', '\n').trimEnd() + '\n'
  } catch (error) {
    fail(`${relSource} failed MDX compilation: ${error instanceof Error ? error.message : String(error)}`)
  }

  mkdirSync(dirname(compiledPath), { recursive: true })
  writeFileSync(compiledPath, compiled)

  const slug = basename(sourcePath).replace(ARTICLE_EXTENSION_RE, '')
  return {
    slug,
    title: parsed.data.title,
    sourcePath: parsed.data.sourcePath,
    sourceSha256: sha256(source),
    compiledFormat: 'mdx-function-body',
    compiledPath: `compiled/articles/${slug}.mjs`,
    compiledSha256: sha256(compiled),
  }
}

export function buildContentRelease(options: BuildContentReleaseOptions): ContentReleaseManifest {
  const inputDir = resolve(options.inputDir)
  const outputDir = resolve(options.outputDir)
  const rendererRoot = resolve(options.rendererRoot)

  if (!existsSync(inputDir)) fail(`input directory does not exist: ${inputDir}`)
  assertCommit(options.sourceCommit, 'source commit')
  assertCommit(options.rendererCommit, 'renderer commit')

  const mirror = assertMirrorManifest(inputDir)
  const contract = rendererContract(rendererRoot)
  const allowed = allowedComponents()
  let completedManifest: ContentReleaseManifest | null = null

  publishDirectoryAtomically(outputDir, (stagingDir) => {
    const payloadDir = join(stagingDir, 'payload')
    const compiledDir = join(stagingDir, 'compiled', 'articles')
    cpSync(inputDir, payloadDir, { recursive: true, dereference: false })
    mkdirSync(compiledDir, { recursive: true })

    const articleDir = join(payloadDir, 'articles')
    if (!existsSync(articleDir)) fail(`production mirror has no articles directory: ${articleDir}`)
    const articleFiles = readdirSync(articleDir)
      .filter((name) => ARTICLE_EXTENSION_RE.test(name))
      .sort((a, b) => a.localeCompare(b))

    const articles: ContentReleaseArticle[] = []
    for (const name of articleFiles) {
      if (!name.endsWith('.mdx')) fail(`public article ${name} is not MDX and cannot enter the compiled release`)
      articles.push(compileArticle(join(articleDir, name), join(compiledDir, name.replace(/\.mdx$/, '.mjs')), allowed))
    }

    const payloadFiles = listFiles(payloadDir).map((path) => fileMetadata(payloadDir, path))
    const releaseIdentity = {
      schemaVersion: CONTENT_RELEASE_SCHEMA_VERSION,
      sourceCommit: options.sourceCommit,
      rendererCommit: options.rendererCommit,
      rendererContractSha256: contract.hash,
      securityPolicyVersion: CONTENT_RELEASE_SECURITY_POLICY_VERSION,
      payloadFiles,
      articles,
    }
    const releaseId = sha256(canonicalJson(releaseIdentity))

    completedManifest = {
      schemaVersion: CONTENT_RELEASE_SCHEMA_VERSION,
      releaseId,
      source: {
        repository: options.sourceRepository ?? 'jeremiealcaraz/j12zcontent',
        commit: options.sourceCommit,
        exportSchemaVersion: mirror.sourceSchemaVersion!,
        exportGeneratedAt: mirror.sourceGeneratedAt ?? null,
      },
      renderer: {
        repository: options.rendererRepository ?? 'jeremiealcaraz/j12zdotcom',
        commit: options.rendererCommit,
        contractVersion: CONTENT_RENDERER_CONTRACT_VERSION,
        contractSha256: contract.hash,
        contractPaths: contract.paths,
      },
      security: {
        policyVersion: CONTENT_RELEASE_SECURITY_POLICY_VERSION,
      },
      payload: {
        mirrorMode: 'prod',
        sourceExportMode: 'public',
        files: payloadFiles,
        articles,
      },
    }

    writeFileSync(join(stagingDir, 'manifest.json'), JSON.stringify(completedManifest, null, 2) + '\n')
  })

  if (!completedManifest) fail('content release completed without a manifest')
  return completedManifest
}
