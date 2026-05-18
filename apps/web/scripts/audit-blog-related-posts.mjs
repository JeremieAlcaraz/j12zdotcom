#!/usr/bin/env node
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const BLOG_DIR = new URL('../src/content/blog/', import.meta.url)

function parseFrontmatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return null
  return match[1]
}

function readScalar(frontmatter, key) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*["']?(.+?)["']?\\s*$`, 'm'))
  return match?.[1]?.trim()
}

function readList(frontmatter, key) {
  const lines = frontmatter.split('\n')
  const start = lines.findIndex(line => line.trim() === `${key}:`)
  if (start === -1) return []

  const values = []
  for (const line of lines.slice(start + 1)) {
    if (/^[A-Za-z0-9_-]+:/.test(line)) break
    const item = line.match(/^\s*-\s*(.+?)\s*$/)
    if (item) values.push(item[1].replace(/^['"]|['"]$/g, ''))
  }
  return values
}

const articles = readdirSync(BLOG_DIR)
  .filter(file => file.endsWith('.md') || file.endsWith('.mdx'))
  .map(file => {
    const source = readFileSync(join(BLOG_DIR.pathname, file), 'utf8')
    const frontmatter = parseFrontmatter(source)
    return {
      file,
      slug: basename(file).replace(/\.mdx?$/, ''),
      frontmatter,
      relatedPosts: frontmatter ? readList(frontmatter, 'relatedPosts') : [],
      image: frontmatter ? readScalar(frontmatter, 'image') : undefined,
    }
  })

const slugs = new Set(articles.map(article => article.slug))
const errors = []
const warnings = []

for (const article of articles) {
  for (const relatedSlug of article.relatedPosts) {
    if (relatedSlug === article.slug) {
      errors.push(`${article.file}: relatedPosts references itself (${relatedSlug})`)
    } else if (!slugs.has(relatedSlug)) {
      errors.push(`${article.file}: relatedPosts references unknown slug (${relatedSlug})`)
    }
  }

  if (!article.image) {
    warnings.push(`${article.file}: no image; related posts will use the local theme fallback`)
  }
}

if (warnings.length > 0) {
  console.warn(`Blog related posts warnings (${warnings.length}):`)
  for (const warning of warnings) console.warn(`- ${warning}`)
}

if (errors.length > 0) {
  console.error(`Blog related posts errors (${errors.length}):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}

console.log(`✓ Blog related posts audit passed (${articles.length} article(s), ${warnings.length} warning(s))`)
