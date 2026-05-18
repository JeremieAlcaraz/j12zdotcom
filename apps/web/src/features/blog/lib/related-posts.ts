import type { CollectionEntry } from 'astro:content'
import { isPublicContent } from '@/content/visibility'

type ArticleEntry = CollectionEntry<'articles'>

export type ArticleRelatedPostCard = {
  title: string
  category: string
  image: string
  href: string
}

type RelatedPostOptions = {
  currentPost: ArticleEntry
  posts: ArticleEntry[]
  limit?: number
}

const THEME_LABELS: Record<string, string> = {
  creativite: 'Créativité',
  numerique: 'Numérique',
  'prendre-soin': 'Prendre soin',
  productivite: 'Productivité',
  notion: 'Notion',
  automatisation: 'Automatisation',
  ai: 'IA',
  organisation: 'Organisation',
  freelance: 'Freelance',
  sante: 'Santé',
  design: 'Design',
  systemes: 'Systèmes',
  lenteur: 'Lenteur',
  pensee: 'Pensée',
  rituels: 'Rituels',
  outils: 'Outils',
}

function articleDateValue(post: ArticleEntry) {
  return new Date(post.data.publishedAt ?? post.data.date).getTime()
}

function scoreBySharedThemes(currentPost: ArticleEntry, candidate: ArticleEntry) {
  const currentThemes = new Set(currentPost.data.themes)
  return candidate.data.themes.filter(theme => currentThemes.has(theme)).length
}

function dedupeById(posts: ArticleEntry[]) {
  const seen = new Set<string>()
  return posts.filter(post => {
    if (seen.has(post.id)) return false
    seen.add(post.id)
    return true
  })
}

function toRelatedPostCard(post: ArticleEntry): ArticleRelatedPostCard {
  const category = post.data.themes[0]

  return {
    title: post.data.title,
    category: category ? THEME_LABELS[category] ?? category : 'Article',
    image: post.data.image ?? post.data.heroImage ?? `https://picsum.photos/seed/${post.id}/1200/800`,
    href: `/blog/${post.id}`,
  }
}

export function getRelatedPostsForArticle({
  currentPost,
  posts,
  limit = 3,
}: RelatedPostOptions): ArticleRelatedPostCard[] {
  const publicCandidates = posts
    .filter(post => post.id !== currentPost.id)
    .filter(post => !post.id.startsWith('demo-'))
    .filter(post => isPublicContent({ editorialStatus: post.data.editorialStatus }))

  const bySlug = new Map(publicCandidates.map(post => [post.id, post]))
  const manualPosts = (currentPost.data.relatedPosts ?? [])
    .map(slug => bySlug.get(slug))
    .filter((post): post is ArticleEntry => Boolean(post))

  const themeMatchedPosts = publicCandidates
    .map(post => ({ post, score: scoreBySharedThemes(currentPost, post) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || articleDateValue(b.post) - articleDateValue(a.post))
    .map(({ post }) => post)

  const latestPosts = [...publicCandidates].sort((a, b) => articleDateValue(b) - articleDateValue(a))

  return dedupeById([...manualPosts, ...themeMatchedPosts, ...latestPosts])
    .slice(0, limit)
    .map(toRelatedPostCard)
}
