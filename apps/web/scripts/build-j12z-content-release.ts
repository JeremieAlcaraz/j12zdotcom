import { execFileSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildContentRelease } from './content-release.ts'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = resolve(SCRIPT_DIR, '..')
const REPO_ROOT = resolve(WEB_ROOT, '..', '..')

type Arguments = {
  inputDir: string
  outputDir: string
  rendererCommit: string
  rendererRoot: string
  sourceCommit: string
}

function fail(message: string): never {
  console.error(`[content-release] ${message}`)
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
  for (let index = 0; index < normalizedArgv.length; index += 1) {
    const key = normalizedArgv[index]
    if (!key?.startsWith('--')) fail(`unexpected argument ${JSON.stringify(key)}`)
    const value = normalizedArgv[index + 1]
    if (!value || value.startsWith('--')) fail(`missing value for ${key}`)
    values.set(key.slice(2), value)
    index += 1
  }

  const sourceCommit = values.get('source-commit') ?? process.env.J12Z_CONTENT_SOURCE_COMMIT
  if (!sourceCommit) fail('source commit is required; pass --source-commit or J12Z_CONTENT_SOURCE_COMMIT')

  return {
    inputDir: resolve(values.get('input') ?? join(WEB_ROOT, 'src', 'content', 'generated', 'j12z-content', 'prod')),
    outputDir: resolve(values.get('output') ?? join(WEB_ROOT, 'dist', 'j12z-content-release')),
    rendererRoot: resolve(values.get('renderer-root') ?? WEB_ROOT),
    rendererCommit: values.get('renderer-commit') ?? process.env.J12Z_RENDERER_COMMIT ?? gitCommit(REPO_ROOT),
    sourceCommit,
  }
}

const options = parseArguments(process.argv.slice(2))
const startedAt = performance.now()
const manifest = buildContentRelease(options)
const durationMs = Math.round(performance.now() - startedAt)

console.log('[content-release] immutable artifact built')
console.log(`  release  ${manifest.releaseId}`)
console.log(`  source   ${manifest.source.commit}`)
console.log(`  renderer ${manifest.renderer.commit}`)
console.log(`  security ${manifest.security.policyVersion}`)
console.log(`  articles ${manifest.payload.articles.length}`)
console.log(`  files    ${manifest.payload.files.length}`)
console.log(`  output   ${options.outputDir}`)
console.log(`  duration ${durationMs}ms`)
