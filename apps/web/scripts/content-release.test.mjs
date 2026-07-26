import { afterEach, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'

import { Fragment, jsx, jsxs } from 'react/jsx-runtime'
import { renderToStaticMarkup } from 'react-dom/server'

import { buildContentRelease } from './content-release.ts'

const roots = []
const SOURCE_COMMIT = 'a'.repeat(40)
const RENDERER_COMMIT = 'b'.repeat(40)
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

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function createFixture() {
  const root = mkdtempSync(join(tmpdir(), 'j12z-content-release-'))
  roots.push(root)
  const inputDir = join(root, 'input')
  const rendererRoot = join(root, 'renderer')
  mkdirSync(join(inputDir, 'articles'), { recursive: true })
  mkdirSync(join(inputDir, '_records', 'articles'), { recursive: true })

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

  return { root, inputDir, rendererRoot }
}

function article({
  body = '<ArticleParagraph>Une semaine habitable.</ArticleParagraph>',
  editorialStatus = 'published',
  slug = 'article-test',
  title = 'Article test',
} = {}) {
  return {
    slug,
    source: `---\nexportMode: public\nbodyFormat: mdx-j12zdotcom\neditorialStatus: ${editorialStatus}\ndraft: false\ntitle: ${title}\nsourcePath: content/blog/${slug}.md\n---\n\n${body}\n`,
  }
}

function writeArticle(inputDir, value) {
  writeFileSync(join(inputDir, 'articles', `${value.slug}.mdx`), value.source)
  writeFileSync(join(inputDir, '_records', 'articles', `${value.slug}.json`), JSON.stringify({
    slug: value.slug,
    editorialStatus: 'published',
  }, null, 2) + '\n')
}

function build(fixture, outputName = 'release') {
  return buildContentRelease({
    inputDir: fixture.inputDir,
    outputDir: join(fixture.root, outputName),
    rendererRoot: fixture.rendererRoot,
    sourceCommit: SOURCE_COMMIT,
    rendererCommit: RENDERER_COMMIT,
  })
}

describe('buildContentRelease', () => {
  test('builds a deterministic immutable artifact for a published MDX article', () => {
    const fixture = createFixture()
    writeArticle(fixture.inputDir, article({
      body: "import { ArticleParagraph } from '@/features/blog/components/core-editorial-components'\n\n<ArticleParagraph>Une semaine habitable.</ArticleParagraph>",
    }))

    const first = build(fixture, 'release-a')
    const second = build(fixture, 'release-b')

    expect(first).toEqual(second)
    expect(first.payload.articles).toHaveLength(1)
    expect(first.payload.articles[0].slug).toBe('article-test')
    expect(first.source.commit).toBe(SOURCE_COMMIT)
    expect(first.renderer.commit).toBe(RENDERER_COMMIT)
    expect(first.schemaVersion).toBe('1.1.0')
    expect(first.security.policyVersion).toBe('1.0.0')
    expect(readFileSync(join(fixture.root, 'release-a', 'manifest.json'), 'utf8'))
      .toBe(readFileSync(join(fixture.root, 'release-b', 'manifest.json'), 'utf8'))
    const compiled = readFileSync(join(fixture.root, 'release-a', 'compiled', 'articles', 'article-test.mjs'), 'utf8')
    expect(existsSync(join(fixture.root, 'release-a', 'compiled', 'articles', 'article-test.mjs'))).toBe(true)
    expect(first.payload.articles[0].compiledFormat).toBe('mdx-function-body')
    expect(compiled).not.toContain("from '@/features/blog/components")

    const compiledModule = new Function(compiled)({ Fragment, jsx, jsxs })
    const html = renderToStaticMarkup(jsx(compiledModule.default, {
      components: {
        ArticleParagraph: ({ children }) => jsx('p', { children }),
      },
    }))
    expect(html).toBe('<p>Une semaine habitable.</p>')
  })

  test('changes the release identity for a new article and a body correction', () => {
    const fixture = createFixture()
    writeArticle(fixture.inputDir, article())
    const initial = build(fixture, 'release-initial')

    writeArticle(fixture.inputDir, article({ slug: 'second-article', title: 'Second article' }))
    const withNewArticle = build(fixture, 'release-new')
    expect(withNewArticle.releaseId).not.toBe(initial.releaseId)
    expect(withNewArticle.payload.articles).toHaveLength(2)

    writeArticle(fixture.inputDir, article({ body: '<ArticleParagraph>Une semaine vraiment habitable.</ArticleParagraph>' }))
    const corrected = build(fixture, 'release-corrected')
    expect(corrected.releaseId).not.toBe(withNewArticle.releaseId)
  })

  test('rejects non-published content and keeps the previous release intact', () => {
    const fixture = createFixture()
    writeArticle(fixture.inputDir, article())
    build(fixture)
    const previousManifest = readFileSync(join(fixture.root, 'release', 'manifest.json'), 'utf8')

    writeArticle(fixture.inputDir, article({ editorialStatus: 'dev' }))
    expect(() => build(fixture)).toThrow('expected "published"')
    expect(readFileSync(join(fixture.root, 'release', 'manifest.json'), 'utf8')).toBe(previousManifest)
  })

  test('rejects unsupported components and imports before publishing an artifact', () => {
    const fixture = createFixture()
    writeArticle(fixture.inputDir, article({ body: '<DangerousWidget />' }))
    expect(() => build(fixture)).toThrow('unsupported MDX components: DangerousWidget')

    writeArticle(fixture.inputDir, article({ body: "import Widget from './widget'\n\n<ArticleParagraph>Texte.</ArticleParagraph>" }))
    expect(() => build(fixture)).toThrow('imports unsupported module "./widget"')
  })

  test('requires full source and renderer commit provenance', () => {
    const fixture = createFixture()
    writeArticle(fixture.inputDir, article())

    expect(() => buildContentRelease({
      inputDir: fixture.inputDir,
      outputDir: join(fixture.root, 'release'),
      rendererRoot: fixture.rendererRoot,
      sourceCommit: 'main',
      rendererCommit: RENDERER_COMMIT,
    })).toThrow('source commit must be a full lowercase 40-character Git SHA')
  })
})
