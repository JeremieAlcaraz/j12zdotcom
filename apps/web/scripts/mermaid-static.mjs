#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const ROOT = resolve(new URL('..', import.meta.url).pathname)
const SOURCE_DIR = join(ROOT, 'src/content/blog/_diagrams')
const OUTPUT_DIR = join(ROOT, 'public/generated/mermaid')
const HASH_PREFIX = 'j12z-mermaid-source-sha256:'
const DEFAULT_RENDERER = 'mmdr'
const RENDERER_VERSION = 'mermaid-rs-renderer:0.2.2'
const RENDER_OPTIONS = ['--width', '1200', '--height', '800']

const mode = process.argv[2] ?? 'render'
const flags = new Set(process.argv.slice(3).filter((arg) => arg.startsWith('--')))
const requestedNames = process.argv.slice(3).filter((arg) => !arg.startsWith('--'))

function rel(path) {
  return relative(process.cwd(), path)
}

function fail(message) {
  console.error(`❌ ${message}`)
  process.exit(1)
}

function hashSource(source) {
  return createHash('sha256')
    .update(`${RENDERER_VERSION}\n${RENDER_OPTIONS.join(' ')}\n`)
    .update(source)
    .digest('hex')
}

function listMmdFiles(dir = SOURCE_DIR) {
  if (!existsSync(dir)) return []

  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return listMmdFiles(path)
    if (entry.isFile() && entry.name.endsWith('.mmd')) return [path]
    return []
  })
}

function outputPathFor(sourcePath) {
  const relativeSource = relative(SOURCE_DIR, sourcePath).replace(/\.mmd$/, '.svg')
  return join(OUTPUT_DIR, relativeSource)
}

function readSvgHash(svgPath) {
  if (!existsSync(svgPath)) return null
  const svg = readFileSync(svgPath, 'utf8')
  const match = svg.match(new RegExp(`${HASH_PREFIX} ([a-f0-9]{64})`))
  return match?.[1] ?? null
}

function isUpToDate(sourcePath) {
  const source = readFileSync(sourcePath, 'utf8')
  const expectedHash = hashSource(source)
  const svgPath = outputPathFor(sourcePath)
  return readSvgHash(svgPath) === expectedHash
}

function rendererCommand() {
  return process.env.MERMAID_RENDERER_CMD || DEFAULT_RENDERER
}

function ensureRenderer() {
  const command = rendererCommand()
  const result = spawnSync(command, ['--version'], { encoding: 'utf8' })
  if (result.status !== 0) {
    fail(`Mermaid renderer not found: ${command}\n\nInstall it with:\n  cargo install mermaid-rs-renderer\n\nOr set MERMAID_RENDERER_CMD to the mmdr binary path.`)
  }
}

function selectFiles() {
  const files = listMmdFiles()
  if (requestedNames.length === 0) return files

  const normalized = new Set(requestedNames.map((name) => name.endsWith('.mmd') ? name : `${name}.mmd`))
  const selected = files.filter((file) => normalized.has(relative(SOURCE_DIR, file)) || normalized.has(file.split('/').pop()))

  if (selected.length === 0) {
    fail(`No Mermaid source matched: ${requestedNames.join(', ')}`)
  }

  return selected
}

function stagedFiles() {
  const result = spawnSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
    cwd: resolve(ROOT, '../..'),
    encoding: 'utf8',
  })

  if (result.status !== 0) {
    fail(`Unable to inspect staged files:\n${result.stderr}`)
  }

  return result.stdout.split('\n').map((line) => line.trim()).filter(Boolean)
}

function hasStagedMermaidSignal() {
  const files = stagedFiles()
  if (files.some((file) => file.startsWith('apps/web/src/content/blog/_diagrams/') && file.endsWith('.mmd'))) {
    return true
  }

  return files.some((file) => {
    if (!file.startsWith('apps/web/src/content/blog/') || !/\.(md|mdx)$/.test(file)) return false
    const absolute = resolve(ROOT, '../..', file)
    if (!existsSync(absolute)) return false
    const content = readFileSync(absolute, 'utf8')
    return content.includes('```mermaid') || content.includes('StaticMermaid') || content.includes('MermaidDiagram')
  })
}

function render() {
  const files = selectFiles()
  if (files.length === 0) {
    console.log(`ℹ️  No Mermaid sources found in ${rel(SOURCE_DIR)}`)
    return
  }

  ensureRenderer()
  mkdirSync(OUTPUT_DIR, { recursive: true })

  let rendered = 0
  let skipped = 0

  for (const sourcePath of files) {
    const source = readFileSync(sourcePath, 'utf8')
    const hash = hashSource(source)
    const svgPath = outputPathFor(sourcePath)

    if (readSvgHash(svgPath) === hash) {
      skipped += 1
      console.log(`↷ up to date ${rel(svgPath)}`)
      continue
    }

    mkdirSync(dirname(svgPath), { recursive: true })
    const result = spawnSync(rendererCommand(), ['--input', sourcePath, '--output', svgPath, ...RENDER_OPTIONS], {
      encoding: 'utf8',
    })

    if (result.status !== 0) {
      fail(`Failed to render ${rel(sourcePath)}:\n${result.stderr || result.stdout}`)
    }

    const svg = readFileSync(svgPath, 'utf8')
    writeFileSync(svgPath, `<!-- ${HASH_PREFIX} ${hash} -->\n${svg}`)
    rendered += 1
    console.log(`✓ rendered ${rel(svgPath)}`)
  }

  console.log(`Done: ${rendered} rendered, ${skipped} skipped.`)
}

function check() {
  if (flags.has('--staged') && !hasStagedMermaidSignal()) {
    console.log('✓ No staged Mermaid changes detected.')
    return
  }

  const files = selectFiles()
  const stale = files.filter((file) => !isUpToDate(file))

  if (stale.length === 0) {
    console.log(`✓ Mermaid SVGs are up to date (${files.length} checked).`)
    return
  }

  console.error('❌ Mermaid SVGs are missing or out of date:')
  for (const file of stale) {
    console.error(`  - ${rel(file)} → ${rel(outputPathFor(file))}`)
  }
  console.error('\nRun:\n  just mermaid\n\nThen stage the generated SVG files.')
  process.exit(1)
}

if (mode === 'render') render()
else if (mode === 'check') check()
else fail(`Unknown mode: ${mode}. Use "render" or "check".`)
