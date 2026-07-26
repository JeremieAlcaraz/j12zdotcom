import { getCollection } from 'astro:content'
import type { APIRoute } from 'astro'

import { isPublicContent } from '@/content/visibility'

export const prerender = true

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export const GET: APIRoute = async ({ site }) => {
  const articles = await getCollection('articles', ({ data }) =>
    isPublicContent({ editorialStatus: data.editorialStatus })
  )
  const siteUrl = (site?.href ?? 'https://jeremiealcaraz.com/').replace(/\/$/, '')
  const themes = [...new Set(articles.flatMap((article) => article.data.themes))].sort()
  const articleEntries = articles
    .map((article) => ({
      path: `/blog/${article.id.replace(/\.(md|mdx)$/, '')}/`,
      lastmod: new Date(article.data.publishedAt ?? article.data.date).toISOString(),
    }))
    .sort((a, b) => a.path.localeCompare(b.path))

  const entries: Array<{ path: string; lastmod?: string }> = [
    { path: '/blog/' },
    ...articleEntries,
    { path: '/categories/' },
    ...themes.map((theme) => ({ path: `/categories/${theme}/` })),
    ...themes.map((theme) => ({ path: `/theme/${theme}/` })),
  ]

  const body = entries
    .map(({ path, lastmod }) => [
      '  <url>',
      `    <loc>${escapeXml(`${siteUrl}${path}`)}</loc>`,
      ...(lastmod ? [`    <lastmod>${escapeXml(lastmod)}</lastmod>`] : []),
      '  </url>',
    ].join('\n'))
    .join('\n')

  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    body,
    '</urlset>',
    '',
  ].join('\n'), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  })
}
