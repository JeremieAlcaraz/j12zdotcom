import type { MarkdownHeading } from 'astro'

/**
 * Blog article outlines describe sections inside the article, not the page
 * title. Astro extracts these headings at build time, so keeping the contract
 * depth-based preserves static rendering and avoids runtime DOM parsing.
 */
export function filterBlogArticleOutlineHeadings(
  headings: readonly MarkdownHeading[]
): MarkdownHeading[] {
  return headings.filter(heading => heading.depth === 2)
}
