import { afterEach, describe, expect, test } from 'bun:test'
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'

import { buildContentRelease } from './content-release.ts'

const roots = []
const SOURCE_COMMIT = 'c'.repeat(40)
const RENDERER_COMMIT = 'd'.repeat(40)
const CONTRACT_PATHS = [
  'astro.config.ts',
  'scripts/content-release-safety.ts',
  'src/content/collections/articles.ts',
  'src/content/j12z-content-mirror.ts',
  'src/features/blog/components/article-mdx-components.ts',
  'src/features/blog/components/core-editorial-components.ts',
  'src/features/blog/components/editorial-components-registry.ts',
  'src/pages/blog/[slug].astro',
]

function createFixture(body) {
  const root = mkdtempSync(join(tmpdir(), 'j12z-content-safety-'))
  roots.push(root)
  const inputDir = join(root, 'input')
  const rendererRoot = join(root, 'renderer')
  mkdirSync(join(inputDir, 'articles'), { recursive: true })

  writeFileSync(join(inputDir, 'manifest.json'), JSON.stringify({
    mirrorMode: 'prod',
    sourceSchemaVersion: '1.0.0',
    sourceExportMode: 'public',
    sourceGeneratedAt: '2026-07-23T10:00:00Z',
  }, null, 2) + '\n')

  for (const path of CONTRACT_PATHS) {
    const fullPath = join(rendererRoot, path)
    mkdirSync(dirname(fullPath), { recursive: true })
    writeFileSync(fullPath, `contract fixture: ${path}\n`)
  }

  writeArticle(inputDir, body)
  return { root, inputDir, rendererRoot, outputDir: join(root, 'release') }
}

function writeArticle(inputDir, body) {
  writeFileSync(join(inputDir, 'articles', 'article-test.mdx'), `---
exportMode: public
bodyFormat: mdx-j12zdotcom
editorialStatus: published
draft: false
title: Article test
sourcePath: content/blog/article-test.md
---

${body}
`)
}

function build(fixture) {
  return buildContentRelease({
    inputDir: fixture.inputDir,
    outputDir: fixture.outputDir,
    rendererRoot: fixture.rendererRoot,
    sourceCommit: SOURCE_COMMIT,
    rendererCommit: RENDERER_COMMIT,
  })
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

const unsafeBodies = [
  ['MDX exports', "export const secret = process.env.SECRET\n\nTexte", 'unsupported MDX ESM'],
  ['side-effect imports', "import 'dangerous-package'\n\nTexte", 'unsupported MDX ESM'],
  ['member expressions', '<ArticleCallout>{process.env.SECRET}</ArticleCallout>', 'MemberExpression'],
  ['function calls', '<ArticleCallout>{fetch("https://example.com")}</ArticleCallout>', 'CallExpression'],
  ['spread attributes', '<ArticleCallout {...props}>Texte</ArticleCallout>', 'spread/expression attribute'],
  ['script elements', '<script>window.__xss = true</script>', 'forbidden HTML element <script>'],
  ['style elements', '<style>{`body { display: none }`}</style>', 'forbidden HTML element <style>'],
  ['iframe elements', '<iframe src="https://example.com" />', 'forbidden HTML element <iframe>'],
  ['object elements', '<object data="https://example.com" />', 'forbidden HTML element <object>'],
  ['unknown intrinsic elements', '<form action="/submit" />', 'unsupported HTML element <form>'],
  ['event handlers', '<img src="/safe.png" onError="alert(1)" />', 'event handler attribute onError'],
  ['inline styles', '<p style="background: red">Texte</p>', 'forbidden attribute style'],
  ['javascript Markdown links', '[Dangereux](javascript:alert(document.domain))', 'forbidden URL scheme "javascript"'],
  ['mixed-case schemes', '<ArticleLinkButton href="JaVaScRiPt:alert(1)">Lien</ArticleLinkButton>', 'forbidden URL scheme "javascript"'],
  ['percent-encoded schemes', '<ArticleLinkButton href="javascript%3Aalert(1)">Lien</ArticleLinkButton>', 'forbidden URL scheme "javascript"'],
  ['entity-encoded schemes', '<ArticleLinkButton href="javascript&#58;alert(1)">Lien</ArticleLinkButton>', 'forbidden URL scheme "javascript"'],
  ['data URLs', '<img src="data:text/html;base64,PHNjcmlwdD4=" />', 'forbidden URL scheme "data"'],
  ['unsafe srcset candidates', '<img src="/safe.png" srcSet="/safe.png 1x, javascript:alert(1) 2x" />', 'forbidden URL scheme "javascript"'],
  ['protocol-relative URLs', '<a href="//evil.example">Lien</a>', 'protocol-relative URL'],
  ['dynamic URL expressions', '<ArticleLinkButton href={process.env.URL}>Lien</ArticleLinkButton>', 'href must be a static string URL'],
  ['non-string URL expressions', '<ArticleLinkButton href={["javascript:alert(1)"]}>Lien</ArticleLinkButton>', 'href must be a static string URL'],
  ['nested unsafe URLs', '<ArticleCallout config={{ url: "javascript:alert(1)" }}>Texte</ArticleCallout>', 'forbidden URL scheme "javascript"'],
  ['nested HTML injection props', '<ArticleCallout config={{ dangerouslySetInnerHTML: { __html: "unsafe" } }}>Texte</ArticleCallout>', 'forbidden object key "dangerouslySetInnerHTML"'],
  ['prototype object keys', '<ArticleCallout config={{ __proto__: { polluted: true } }}>Texte</ArticleCallout>', 'forbidden object key "__proto__"'],
  ['unsafe blank targets', '<a href="https://example.com" target="_blank">Lien</a>', 'rel="noopener noreferrer"'],
]

describe('content release MDX safety policy', () => {
  for (const [name, body, expected] of unsafeBodies) {
    test(`rejects ${name}`, () => {
      const fixture = createFixture(body)
      expect(() => build(fixture)).toThrow(expected)
    })
  }

  test('rejects unsafe frontmatter URLs before compilation', () => {
    const fixture = createFixture('Texte sûr.')
    const articlePath = join(fixture.inputDir, 'articles', 'article-test.mdx')
    const source = readFileSync(articlePath, 'utf8').replace(
      'sourcePath: content/blog/article-test.md',
      'sourcePath: content/blog/article-test.md\nimage: javascript:alert(document.domain)',
    )
    writeFileSync(articlePath, source)

    expect(() => build(fixture)).toThrow('src uses forbidden URL scheme "javascript"')
  })

  test('accepts declarative core component props and safe URLs', () => {
    const fixture = createFixture(`
<ArticleTable
  columns={[
    { key: 'criterion', label: 'Critère' },
    { key: 'value', label: 'Valeur' }
  ]}
  rows={[
    { criterion: 'Rythme', value: 'Doux' }
  ]}
/>

<ArticleLinkButton href="/auth/settings">Chemin interne</ArticleLinkButton>{' '}
<a href="https://example.com" target="_blank" rel="noopener noreferrer">HTTPS</a>

[Ancre](#section) · [Email](mailto:hello@example.com) · [Téléphone](tel:+33123456789)

<img src="/safe.png" srcSet="/safe.png 1x, https://example.com/safe.png 2x" alt="Sûr" />
<p id="section" data-kind="safe">Texte sûr.</p>
`)

    const manifest = build(fixture)
    expect(manifest.payload.articles).toHaveLength(1)
    expect(manifest.security.policyVersion).toBe('1.0.0')
  })

  test('keeps the previous immutable release when safety validation fails', () => {
    const fixture = createFixture('<ArticleCallout>Version sûre.</ArticleCallout>')
    build(fixture)
    const previousManifest = readFileSync(join(fixture.outputDir, 'manifest.json'), 'utf8')

    writeArticle(fixture.inputDir, '<script>window.__xss = true</script>')
    expect(() => build(fixture)).toThrow('forbidden HTML element <script>')
    expect(readFileSync(join(fixture.outputDir, 'manifest.json'), 'utf8')).toBe(previousManifest)
  })

  test('accepts every article in the current production mirror', () => {
    const root = mkdtempSync(join(tmpdir(), 'j12z-current-content-safety-'))
    roots.push(root)
    const manifest = buildContentRelease({
      inputDir: join(process.cwd(), 'src', 'content', 'generated', 'j12z-content', 'prod'),
      outputDir: join(root, 'release'),
      rendererRoot: process.cwd(),
      sourceCommit: SOURCE_COMMIT,
      rendererCommit: RENDERER_COMMIT,
    })

    expect(manifest.payload.articles.length).toBeGreaterThan(0)
    expect(manifest.security.policyVersion).toBe('1.0.0')
  })
})
