#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(__dirname, '..')
const repoRoot = path.resolve(webRoot, '..', '..')
const generatedRoot = path.join(webRoot, 'src/content/generated/j12z-content')
const corePaletteFile = path.join(webRoot, 'src/features/blog/components/core-editorial-components.ts')
const defaultContractFile = path.resolve(repoRoot, '..', '..', 'j12z-content/contracts/j12zdotcom-mdx-components.md')
const contractFile = process.env.J12Z_MDX_COMPONENT_CONTRACT_FILE || defaultContractFile
const contractRequired = process.env.J12Z_MDX_COMPONENT_CONTRACT_REQUIRED === '1'

const modes = ['prod', 'dev']
const coreImportPath = '@/features/blog/components/core-editorial-components'
const allowedNonComponentTags = new Set(['Fragment'])

function readCoreArticleExports() {
  const source = fs.readFileSync(corePaletteFile, 'utf8')
  const names = new Set()
  for (const match of source.matchAll(/\bas\s+(Article[A-Z][A-Za-z0-9_]*)\b/g)) names.add(match[1])
  for (const match of source.matchAll(/\b(Article[A-Z][A-Za-z0-9_]*)\b/g)) names.add(match[1])
  return names
}

function readContractComponents() {
  if (!fs.existsSync(contractFile)) {
    if (contractRequired) {
      throw new Error(`Required J12Z MDX component contract not found: ${contractFile}`)
    }
    return null
  }
  const source = fs.readFileSync(contractFile, 'utf8')
  const names = new Set()
  for (const line of source.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('| `Article')) continue
    const match = trimmed.match(/^\| `([^`]+)`/)
    if (match) names.add(match[1])
  }
  return names
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return []
  const result = []
  for (const name of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, name)
    const stat = fs.statSync(full)
    if (stat.isDirectory()) result.push(...listFiles(full))
    else if (name.endsWith('.mdx')) result.push(full)
  }
  return result
}

function stripFencedCode(source) {
  return source.replace(/```[\s\S]*?```/g, '')
}

function lineOf(source, index) {
  return source.slice(0, index).split('\n').length
}

function scanFile(file, allowedComponents, mode) {
  const source = fs.readFileSync(file, 'utf8')
  const scanSource = stripFencedCode(source)
  const findings = []

  for (const match of scanSource.matchAll(/(^|\n)\s*import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g)) {
    const sourcePath = match[3]
    if (sourcePath === coreImportPath) continue
    findings.push({
      mode,
      line: lineOf(scanSource, match.index ?? 0),
      kind: 'forbidden-mdx-import',
      detail: match[0].trim().replace(/\s+/g, ' '),
      message: 'Generated j12z-content MDX must not import arbitrary website internals; use the J12Z Article* registry or the core palette import only.',
    })
  }

  for (const match of scanSource.matchAll(/<\/?([A-Z][A-Za-z0-9_]*)\b/g)) {
    const name = match[1]
    if (allowedComponents.has(name) || allowedNonComponentTags.has(name)) continue
    findings.push({
      mode,
      line: lineOf(scanSource, match.index ?? 0),
      kind: name.startsWith('Article') ? 'unknown-article-component' : 'unsupported-mdx-component',
      detail: name,
      message: name.startsWith('Article')
        ? 'This Article* component is not exposed by core-editorial-components.ts.'
        : 'Only the J12Z Article* MDX component registry is supported in generated content.',
    })
  }

  return findings
}

function main() {
  const allowedComponents = readCoreArticleExports()
  let contractComponents
  try {
    contractComponents = readContractComponents()
  } catch (error) {
    console.error(`[check:j12z-mdx-components] ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
    return
  }
  const findings = []

  if (contractComponents) {
    for (const name of contractComponents) {
      if (!allowedComponents.has(name)) {
        findings.push({
          mode: 'contract',
          file: path.relative(repoRoot, contractFile),
          line: 1,
          kind: 'contract-component-missing-from-runtime',
          detail: name,
          message: 'The j12z-content MDX contract documents a component that is not exported by the website core palette.',
        })
      }
    }
  } else {
    console.warn(`[check:j12z-mdx-components] contract file not found; skipped contract comparison: ${contractFile}`)
  }

  let checked = 0
  for (const mode of modes) {
    const articleDir = path.join(generatedRoot, mode, 'articles')
    for (const file of listFiles(articleDir)) {
      checked += 1
      const fileFindings = scanFile(file, allowedComponents, mode)
      for (const finding of fileFindings) findings.push({ file: path.relative(repoRoot, file), ...finding })
    }
  }

  console.log(`[check:j12z-mdx-components] checked ${checked} generated MDX article file(s).`)
  console.log(`[check:j12z-mdx-components] allowed components: ${[...allowedComponents].sort().join(', ')}`)

  const blockingFindings = findings.filter((finding) => finding.mode !== 'dev')
  const warningFindings = findings.filter((finding) => finding.mode === 'dev')

  for (const finding of findings) {
    const label = finding.mode === 'dev' ? 'WARN' : 'FAIL'
    const output = finding.mode === 'dev' ? console.warn : console.error
    output(`\n[${label}] ${finding.file}:${finding.line}`)
    output(`  ${finding.kind}`)
    output(`  ${finding.message}`)
    if (finding.detail) output(`  → ${finding.detail}`)
  }

  if (warningFindings.length > 0) {
    console.warn(`\nDev mirror baseline: ${warningFindings.length} finding(s) reported but non-blocking.`)
  }

  if (blockingFindings.length === 0) {
    console.log('✓ Generated J12Z MDX component check passed.')
    return
  }

  console.error(`\n✗ Generated J12Z MDX component check failed with ${blockingFindings.length} blocking finding(s).`)
  process.exitCode = 1
}

main()
