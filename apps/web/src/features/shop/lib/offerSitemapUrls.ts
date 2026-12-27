import { readdirSync, readFileSync } from 'node:fs'
import matter from 'gray-matter'

/**
 * Les fiches /shop/<slug> sont rendues à la demande : @astrojs/sitemap ne les voit pas.
 * On lit donc les offres publiées au build pour les lui déclarer.
 */
export function listOfferSitemapUrls(offersDir: string, site: string): string[] {
  return readdirSync(offersDir)
    .filter((file) => /\.mdx?$/.test(file) && !file.startsWith('-'))
    .filter((file) => {
      const { data } = matter(readFileSync(`${offersDir}/${file}`, 'utf8'))
      return data.editorialStatus === 'published' && data.lifecycleStatus !== 'archived'
    })
    .map((file) => `${site}/shop/${file.replace(/\.mdx?$/, '')}`)
    .sort()
}
