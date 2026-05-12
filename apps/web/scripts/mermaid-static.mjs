#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'

const ROOT = resolve(new URL('..', import.meta.url).pathname)
const REPO_ROOT = resolve(ROOT, '../..')
const SOURCE_DIR = join(ROOT, 'src/content/blog/_diagrams')
const OUTPUT_DIR = join(ROOT, 'public/generated/mermaid')
const HASH_PREFIX = 'j12z-mermaid-source-sha256:'
const DEFAULT_RENDERER = 'mmdr'
const RENDERER_VERSION = 'mermaid-rs-renderer:0.2.2'
const RENDER_OPTIONS = ['--width', '1200', '--height', '800']
const STATIC_MERMAID_IMPORT = "import StaticMermaid from '@/features/blog/ui/StaticMermaid.astro'"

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

function selectFiles(names = requestedNames) {
  const files = listMmdFiles()
  if (names.length === 0) return files

  const normalized = new Set(names.map((name) => name.endsWith('.mmd') ? name : `${name}.mmd`))
  const selected = files.filter((file) => normalized.has(relative(SOURCE_DIR, file)) || normalized.has(file.split('/').pop()))

  if (selected.length === 0) {
    fail(`No Mermaid source matched: ${names.join(', ')}`)
  }

  return selected
}

function stagedFiles() {
  const result = spawnSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
    cwd: REPO_ROOT,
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
    const absolute = resolve(REPO_ROOT, file)
    if (!existsSync(absolute)) return false
    const content = readFileSync(absolute, 'utf8')
    return content.includes('```mermaid') || content.includes('StaticMermaid') || content.includes('MermaidDiagram')
  })
}

function renderFiles(files) {
  if (files.length === 0) {
    console.log(`ℹ️  No Mermaid sources found in ${rel(SOURCE_DIR)}`)
    return { rendered: 0, skipped: 0 }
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

  return { rendered, skipped }
}

function render() {
  const { rendered, skipped } = renderFiles(selectFiles())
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

function resolveArticlePath(input) {
  if (!input) fail('Missing article path. Usage: just mermaid-article apps/web/src/content/blog/example.mdx')
  const path = resolve(process.cwd(), input)
  if (!existsSync(path)) fail(`Article not found: ${input}`)
  if (!/\.(md|mdx)$/.test(path)) fail(`Expected a .md or .mdx article, got: ${input}`)
  return path
}

function articleSlug(articlePath) {
  const extension = extname(articlePath)
  const name = basename(articlePath, extension)
  return slugify(name === 'index' ? basename(dirname(articlePath)) : name)
}

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'diagram'
}

function parseFenceMeta(rawMeta) {
  const meta = {}
  const attrPattern = /(\w+)=("[^"]*"|'[^']*'|\S+)/g
  let match
  while ((match = attrPattern.exec(rawMeta)) !== null) {
    const [, key, rawValue] = match
    meta[key] = rawValue.replace(/^['"]|['"]$/g, '')
  }
  return meta
}

function findMermaidBlocks(content) {
  const blocks = []
  const pattern = /^```mermaid([^\n]*)\n([\s\S]*?)^```[ \t]*$/gm
  let match
  while ((match = pattern.exec(content)) !== null) {
    blocks.push({
      full: match[0],
      meta: parseFenceMeta(match[1] ?? ''),
      chart: match[2].replace(/\s+$/, '') + '\n',
      index: blocks.length + 1,
    })
  }
  return blocks
}

function escapeMdx(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function componentFor({ svgUrl, title, alt }) {
  const lines = ['<StaticMermaid', `  src="${svgUrl}"`]
  if (title) lines.push(`  title="${escapeMdx(title)}"`)
  if (alt) lines.push(`  alt="${escapeMdx(alt)}"`)
  lines.push('/>')
  return lines.join('\n')
}

function ensureStaticMermaidImport(content) {
  if (content.includes(STATIC_MERMAID_IMPORT)) return content

  const frontmatterMatch = content.match(/^---\n[\s\S]*?\n---\n?/)
  const insertAt = frontmatterMatch ? frontmatterMatch[0].length : 0
  const before = content.slice(0, insertAt)
  const after = content.slice(insertAt).replace(/^\n*/, '')
  return `${before}${before && !before.endsWith('\n') ? '\n' : ''}${STATIC_MERMAID_IMPORT}\n\n${after}`
}

function convertArticle({ checkOnly = false } = {}) {
  const articlePath = resolveArticlePath(requestedNames[0])
  const extension = extname(articlePath)
  const content = readFileSync(articlePath, 'utf8')
  const blocks = findMermaidBlocks(content)

  if (blocks.length === 0) {
    console.log(`✓ No inline Mermaid blocks found in ${rel(articlePath)}.`)
    return
  }

  if (extension !== '.mdx') {
    fail(`Inline Mermaid conversion uses StaticMermaid and requires MDX. Rename to .mdx first: ${rel(articlePath)}`)
  }

  if (checkOnly) {
    console.error(`❌ Inline Mermaid blocks need conversion in ${rel(articlePath)} (${blocks.length} found).`)
    console.error(`\nRun:\n  just mermaid-article ${rel(articlePath)}\n`)
    process.exit(1)
  }

  const slug = articleSlug(articlePath)
  const usedIds = new Set()
  const sourcesToRender = []
  let nextFallbackIndex = 1
  let rewritten = content

  for (const block of blocks) {
    const explicitId = block.meta.id ? slugify(block.meta.id) : null
    const titleId = block.meta.title ? slugify(block.meta.title) : null
    let diagramId = explicitId || titleId || `diagram-${nextFallbackIndex++}`

    if (usedIds.has(diagramId)) {
      if (explicitId) fail(`Duplicate Mermaid id "${block.meta.id}" in ${rel(articlePath)}.`)
      let suffix = 2
      while (usedIds.has(`${diagramId}-${suffix}`)) suffix += 1
      diagramId = `${diagramId}-${suffix}`
    }
    usedIds.add(diagramId)

    const sourcePath = join(SOURCE_DIR, slug, `${diagramId}.mmd`)
    const svgPath = outputPathFor(sourcePath)
    const svgUrl = `/generated/mermaid/${relative(OUTPUT_DIR, svgPath).split('/').join('/')}`
    const title = block.meta.title ?? ''
    const alt = block.meta.alt ?? (title ? `Diagramme Mermaid : ${title}` : `Diagramme Mermaid ${block.index}`)

    mkdirSync(dirname(sourcePath), { recursive: true })
    writeFileSync(sourcePath, block.chart)
    sourcesToRender.push(sourcePath)

    rewritten = rewritten.replace(block.full, componentFor({ svgUrl, title, alt }))
    console.log(`✓ extracted ${rel(sourcePath)}`)
  }

  rewritten = ensureStaticMermaidImport(rewritten)
  writeFileSync(articlePath, rewritten)
  console.log(`✓ updated ${rel(articlePath)}`)

  const { rendered, skipped } = renderFiles(sourcesToRender)
  console.log(`Done: ${blocks.length} block(s) converted, ${rendered} rendered, ${skipped} skipped.`)
}

if (mode === 'render') render()
else if (mode === 'check') check()
else if (mode === 'article') convertArticle()
else if (mode === 'article-check') convertArticle({ checkOnly: true })
else fail(`Unknown mode: ${mode}. Use "render", "check", "article" or "article-check".`)
