#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(__dirname, '..')
const blogDir = path.join(webRoot, 'src/content/blog')
const corePaletteFile = path.join(webRoot, 'src/features/blog/components/core-editorial-components.ts')

const args = new Set(process.argv.slice(2))
const strictLegacy = args.has('--strict-legacy')
const jsonOutput = args.has('--json')

const coreImportPath = '@/features/blog/components/core-editorial-components'

// Temporary baseline for legacy demo/premium articles that predate #704.
// The audit still reports their violations, but does not fail the command until
// they are migrated. New files should not be added here without an issue.
const legacyExceptionFiles = new Set([
  'art-douceur-numerique.mdx',
  'boite-outils-cognitive.mdx',
  'ecosysteme-creatif.mdx',
  'esthetique-lenteur.mdx',
  'minimalisme-chaleureux.mdx',
])

const typographyClassPattern = /(?:^|:)(?:prose|not-prose|font-serif|font-sans|font-mono|font-(?:thin|light|normal|medium|semibold|bold|extrabold|black)|italic|not-italic|leading-(?:none|tight|snug|normal|relaxed|loose|\d+)|tracking-(?:tighter|tight|normal|wide|wider|widest)|uppercase|lowercase|capitalize|normal-case|text-(?:xs|sm|base|lg|xl|[2-9]xl|slate|salmon|skysoft|cream|white|black|transparent)|bg-clip-text)\b/

const forbiddenImportRules = [
  {
    kind: 'forbidden-shared-rich-content-import',
    test: (source) => source === '@/shared/ui/rich-content' || source.startsWith('@/shared/ui/rich-content/'),
    message: 'Blog MDX must use Article* aliases from core-editorial-components, not shared rich-content primitives directly.',
  },
  {
    kind: 'forbidden-internal-blog-source-import',
    test: (source) => source.startsWith('@/features/blog/components/sources/'),
    message: 'Blog MDX should not import internal/archive/source components directly; expose approved Article* aliases through core-editorial-components first.',
  },
  {
    kind: 'non-core-editorial-import',
    test: (source) =>
      source.startsWith('@/features/blog/components/') &&
      source !== coreImportPath &&
      !source.startsWith('@/features/blog/components/sources/') &&
      source.includes('editorial-components'),
    message: 'Editorial components in blog MDX should come from core-editorial-components unless explicitly documented as a legacy exception.',
  },
]

function readCoreArticleExports() {
  const source = fs.readFileSync(corePaletteFile, 'utf8')
  const names = new Set()
  for (const match of source.matchAll(/\bas\s+(Article[A-Z][A-Za-z0-9_]*)\b/g)) {
    names.add(match[1])
  }
  for (const match of source.matchAll(/\b(Article[A-Z][A-Za-z0-9_]*)\b/g)) {
    names.add(match[1])
  }
  return names
}

function lineOf(source, index) {
  return source.slice(0, index).split('\n').length
}

function extractImports(source) {
  const imports = []
  const importPattern = /import\s+([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g
  for (const match of source.matchAll(importPattern)) {
    imports.push({
      statement: match[0],
      specifier: match[1],
      source: match[2],
      index: match.index ?? 0,
    })
  }
  return imports
}

function extractImportedNames(specifier) {
  const names = new Set()
  const named = specifier.match(/\{([\s\S]*?)\}/)
  if (named) {
    for (const part of named[1].split(',')) {
      const clean = part.trim().split(/\s+as\s+/).pop()?.trim()
      if (clean) names.add(clean)
    }
  }
  const defaultName = specifier.replace(/\{[\s\S]*\}/, '').replace(/,/g, '').trim()
  if (defaultName && /^[A-Z][A-Za-z0-9_]*$/.test(defaultName)) names.add(defaultName)
  return names
}

function pushFinding(findings, source, index, kind, message, detail) {
  findings.push({ line: lineOf(source, index), kind, message, detail })
}

function auditFile(filePath, coreArticleExports) {
  const source = fs.readFileSync(filePath, 'utf8')
  const filename = path.basename(filePath)
  const findings = []
  const imports = extractImports(source)

  for (const item of imports) {
    for (const rule of forbiddenImportRules) {
      if (rule.test(item.source)) {
        pushFinding(findings, source, item.index, rule.kind, rule.message, item.source)
      }
    }

    const importedNames = extractImportedNames(item.specifier)
    for (const name of importedNames) {
      if (name.startsWith('Content')) {
        pushFinding(
          findings,
          source,
          item.index,
          'forbidden-content-component-import',
          'Content* primitives are implementation details; blog MDX should import Article* aliases from core-editorial-components.',
          name,
        )
      }
      if (name.startsWith('Article') && item.source !== coreImportPath) {
        pushFinding(
          findings,
          source,
          item.index,
          'article-component-imported-outside-core-palette',
          'Article* components used in blog MDX should be imported from core-editorial-components.',
          `${name} from ${item.source}`,
        )
      }
    }
  }

  for (const match of source.matchAll(/<\/?(Content[A-Z][A-Za-z0-9_]*)\b/g)) {
    pushFinding(
      findings,
      source,
      match.index ?? 0,
      'forbidden-content-component-usage',
      'Use Article* aliases in blog MDX instead of Content* primitives.',
      match[1],
    )
  }

  for (const match of source.matchAll(/<\/?(Article[A-Z][A-Za-z0-9_]*)\b/g)) {
    const componentName = match[1]
    if (!coreArticleExports.has(componentName)) {
      pushFinding(
        findings,
        source,
        match.index ?? 0,
        'article-component-not-in-core-palette',
        'This Article* component is not exposed by core-editorial-components.',
        componentName,
      )
    }
  }

  const classAttributePattern = /\b(className|class)\s*=\s*(?:(["'`])([\s\S]*?)\2|\{\s*(["'`])([\s\S]*?)\4\s*\})/g
  for (const match of source.matchAll(classAttributePattern)) {
    const attributeName = match[1]
    const classValue = match[3] ?? match[5] ?? ''
    if (typographyClassPattern.test(classValue)) {
      pushFinding(
        findings,
        source,
        match.index ?? 0,
        'raw-typography-classname',
        'Avoid direct typography Tailwind classes in blog MDX; prefer Markdown, Article* components, or a governed component.',
        `${attributeName}=${classValue.trim().replace(/\s+/g, ' ')}`,
      )
    }
  }

  for (const match of source.matchAll(/<ArticleRichText\b[\s\S]*?<Article[A-Z][A-Za-z0-9_]*\b[\s\S]*?<\/ArticleRichText>/g)) {
    pushFinding(
      findings,
      source,
      match.index ?? 0,
      'article-rich-text-wraps-controlled-components',
      'ArticleRichText should wrap generated Markdown/HTML, not controlled Article* components.',
      'ArticleRichText contains Article* children',
    )
  }

  const isLegacyException = legacyExceptionFiles.has(filename)
  return {
    file: path.relative(webRoot, filePath),
    filename,
    isLegacyException,
    findings,
    blockingFindings: isLegacyException && !strictLegacy ? [] : findings,
  }
}

function main() {
  const coreArticleExports = readCoreArticleExports()
  const mdxFiles = fs
    .readdirSync(blogDir)
    .filter((name) => name.endsWith('.mdx'))
    .sort()
    .map((name) => path.join(blogDir, name))

  const results = mdxFiles.map((file) => auditFile(file, coreArticleExports))
  const blockingCount = results.reduce((sum, item) => sum + item.blockingFindings.length, 0)
  const legacyFindingCount = results.reduce(
    (sum, item) => sum + (item.isLegacyException && !strictLegacy ? item.findings.length : 0),
    0,
  )
  const findingCount = results.reduce((sum, item) => sum + item.findings.length, 0)

  if (jsonOutput) {
    console.log(
      JSON.stringify(
        {
          ok: blockingCount === 0,
          strictLegacy,
          filesChecked: results.length,
          findingCount,
          blockingCount,
          legacyFindingCount,
          coreArticleExports: [...coreArticleExports].sort(),
          results,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(`Blog MDX editorial audit: checked ${results.length} file(s).`)
    for (const result of results) {
      if (result.findings.length === 0) continue
      const prefix = result.isLegacyException && !strictLegacy ? 'LEGACY' : 'FAIL'
      console.log(`\n[${prefix}] ${result.file}`)
      for (const finding of result.findings) {
        console.log(`  ${finding.line}: ${finding.kind}`)
        console.log(`     ${finding.message}`)
        if (finding.detail) console.log(`     → ${finding.detail}`)
      }
    }
    if (legacyFindingCount > 0 && !strictLegacy) {
      console.log(`\nLegacy baseline: ${legacyFindingCount} finding(s) reported but allowed pending migration.`)
      console.log('Run with --strict-legacy to make legacy exceptions blocking.')
    }
    if (blockingCount === 0) {
      console.log('\n✓ Blog MDX editorial audit passed.')
    } else {
      console.error(`\n✗ Blog MDX editorial audit failed with ${blockingCount} blocking finding(s).`)
    }
  }

  process.exitCode = blockingCount === 0 ? 0 : 1
}

main()
