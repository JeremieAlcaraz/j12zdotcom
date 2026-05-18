import type { CollectionEntry } from 'astro:content'
import { isPublicContent } from '@/content/visibility'
import { getBlogThemeLabel } from '@/features/blog/model/theme-labels'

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

const DEFAULT_RELATED_POST_IMAGE = '/covers/blog/productivite-douce-todoux-cozy.webp'

const THEME_FALLBACK_IMAGES: Record<string, string> = {
  productivite: DEFAULT_RELATED_POST_IMAGE,
  organisation: DEFAULT_RELATED_POST_IMAGE,
  'prendre-soin': DEFAULT_RELATED_POST_IMAGE,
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

function getRelatedPostImage(post: ArticleEntry) {
  const primaryTheme = post.data.themes[0]

  return post.data.image
    ?? post.data.heroImage
    ?? (primaryTheme ? THEME_FALLBACK_IMAGES[primaryTheme] : undefined)
    ?? DEFAULT_RELATED_POST_IMAGE
}

function toRelatedPostCard(post: ArticleEntry): ArticleRelatedPostCard {
  const category = post.data.themes[0]

  return {
    title: post.data.title,
    category: getBlogThemeLabel(category),
    image: getRelatedPostImage(post),
    href: `/blog/${post.id}`,
  }
}

export function getInvalidRelatedPostSlugs(currentPost: ArticleEntry, posts: ArticleEntry[]): string[] {
  const availableSlugs = new Set(posts
    .filter(post => !post.id.startsWith('demo-'))
    .map(post => post.id))

  return (currentPost.data.relatedPosts ?? []).filter(slug =>
    slug === currentPost.id || !availableSlugs.has(slug),
  )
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
