import { execFileSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { renderStaticContentRelease } from './content-static-release.ts'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = resolve(SCRIPT_DIR, '..')
const REPO_ROOT = resolve(WEB_ROOT, '..', '..')

type Arguments = {
  keepWorkspace: boolean
  outputDir: string
  previousReleaseDir?: string
  rendererCommit: string
  rendererPageSet: 'content' | 'full'
  rendererRoot: string
  sourceReleaseDir: string
  workspaceParent?: string
}

function fail(message: string): never {
  console.error(`[content-static-release] ${message}`)
  process.exit(1)
}

function gitCommit(root: string): string {
  try {
    return execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    fail('renderer commit is required outside a Git checkout; pass --renderer-commit or J12Z_RENDERER_COMMIT')
  }
}

function parseArguments(argv: string[]): Arguments {
  const normalizedArgv = argv.filter((argument) => argument !== '--')
  const values = new Map<string, string>()
  let keepWorkspace = false

  for (let index = 0; index < normalizedArgv.length; index += 1) {
    const key = normalizedArgv[index]
    if (key === '--keep-workspace') {
      keepWorkspace = true
      continue
    }
    if (!key?.startsWith('--')) fail(`unexpected argument ${JSON.stringify(key)}`)
    const value = normalizedArgv[index + 1]
    if (!value || value.startsWith('--')) fail(`missing value for ${key}`)
    values.set(key.slice(2), value)
    index += 1
  }

  const sourceReleaseDir = values.get('source-release') ?? process.env.J12Z_CONTENT_SOURCE_RELEASE
  if (!sourceReleaseDir) {
    fail('source release is required; pass --source-release or J12Z_CONTENT_SOURCE_RELEASE')
  }

  const previousReleaseDir = values.get('previous-release') ?? process.env.J12Z_CONTENT_PREVIOUS_STATIC_RELEASE
  const workspaceParent = values.get('workspace-parent') ?? process.env.J12Z_CONTENT_RENDER_WORKSPACE_PARENT
  const rendererPageSet = values.get('renderer-page-set') ?? 'content'
  if (rendererPageSet !== 'content' && rendererPageSet !== 'full') {
    fail(`renderer page set must be "content" or "full", received ${JSON.stringify(rendererPageSet)}`)
  }

  return {
    sourceReleaseDir: resolve(sourceReleaseDir),
    outputDir: resolve(values.get('output') ?? join(WEB_ROOT, 'dist', 'j12z-content-static-release')),
    rendererRoot: resolve(values.get('renderer-root') ?? REPO_ROOT),
    rendererCommit: values.get('renderer-commit') ?? process.env.J12Z_RENDERER_COMMIT ?? gitCommit(REPO_ROOT),
    rendererPageSet,
    ...(previousReleaseDir ? { previousReleaseDir: resolve(previousReleaseDir) } : {}),
    ...(workspaceParent ? { workspaceParent: resolve(workspaceParent) } : {}),
    keepWorkspace,
  }
}

const options = parseArguments(process.argv.slice(2))
const startedAt = performance.now()
const manifest = renderStaticContentRelease(options)
const durationMs = Math.round(performance.now() - startedAt)

console.log('[content-static-release] immutable partial-SSG artifact built')
console.log(`  release        ${manifest.releaseId}`)
console.log(`  source release ${manifest.sourceRelease.releaseId}`)
console.log(`  source commit  ${manifest.sourceRelease.commit}`)
console.log(`  renderer       ${manifest.renderer.commit}`)
console.log(`  routes         ${manifest.output.routes.length}`)
console.log(`  removed        ${manifest.output.removedRoutes.length}`)
console.log(`  assets         ${manifest.output.assets.length}`)
console.log(`  output         ${options.outputDir}`)
console.log(`  duration       ${durationMs}ms`)
