import { describe, expect, it } from 'bun:test'
import { filterBlogArticleOutlineHeadings } from './blog-article-outline.ts'

const heading = (depth, slug, text = slug) => ({ depth, slug, text })

describe('blog article outline heading contract', () => {
  it('keeps only real H2 article sections', () => {
    const result = filterBlogArticleOutlineHeadings([
      heading(1, 'article-title'),
      heading(2, 'first-section'),
      heading(3, 'nested-detail'),
      heading(2, 'second-section'),
    ])

    expect(result).toEqual([
      heading(2, 'first-section'),
      heading(2, 'second-section'),
    ])
  })

  it('never synthesizes or retains an article-title entry', () => {
    const result = filterBlogArticleOutlineHeadings([
      heading(1, 'article-start', 'Article title'),
      heading(2, 'real-section', 'Real section'),
    ])

    expect(result.map(item => item.slug)).toEqual(['real-section'])
  })

  it('preserves the two-section visibility threshold used by the outline component', () => {
    expect(filterBlogArticleOutlineHeadings([
      heading(1, 'article-title'),
      heading(2, 'only-section'),
    ])).toHaveLength(1)

    expect(filterBlogArticleOutlineHeadings([
      heading(2, 'first-section'),
      heading(2, 'second-section'),
    ])).toHaveLength(2)
  })
})
