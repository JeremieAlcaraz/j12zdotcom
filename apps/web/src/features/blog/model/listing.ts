import { getSinglePage } from '@shared/utils/contentParser'
import { isPublicContent } from '@/content/visibility'
import type { ArticleItem } from '@/features/blog/BlogListingClient'
import { ARTICLE_DRAWINGS } from './article-drawings'
import { getBlogThemeLabel } from './theme-labels'

function getStockCover(slug: string) {
  return `https://picsum.photos/seed/blog-new-${slug}/800/1000`
}

function resolvePostImage(slug: string, image: string | undefined) {
  if (image && image !== '/img_opt/image-placeholder.png') return image
  return getStockCover(slug)
}

function formatDate(d: Date | string | undefined) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Articles publiés, du plus récent au plus ancien. */
export async function getArticleItems(): Promise<ArticleItem[]> {
  const posts = await getSinglePage('articles')

  return posts
    .filter(post => isPublicContent({ editorialStatus: post.data.editorialStatus }))
    .sort((a, b) => {
      const da = new Date(a.data.publishedAt ?? a.data.date).getTime()
      const db = new Date(b.data.publishedAt ?? b.data.date).getTime()
      return db - da || a.id.localeCompare(b.id)
    })
    .map(post => ({
      id: post.id,
      title: post.data.title ?? '',
      desc: post.data.excerpt ?? post.data.description ?? '',
      img: resolvePostImage(post.id, post.data.image),
      drawing: ARTICLE_DRAWINGS[post.id],
      date: formatDate(post.data.publishedAt ?? post.data.date),
      time: '5 min',
      category: getBlogThemeLabel(post.data.themes?.[0]),
      href: `/blog/${post.id}`,
    }))
}
