import BlogListingClient, { type ArticleItem } from '../BlogListingClient'

interface BlogExperienceItem {
  id: string
  href: string
  title: string
  excerpt?: string
  author?: string
  tag?: string
  cover?: string | null
}

interface Props {
  items: BlogExperienceItem[]
}

export default function BlogExperience({ items }: Props) {
  const articles: ArticleItem[] = items.map(item => ({
    id: item.id,
    href: item.href,
    title: item.title,
    desc: item.excerpt ?? '',
    img: item.cover ?? '',
    date: '',
    time: '',
    category: item.tag ?? '',
  }))

  return <BlogListingClient articles={articles} />
}
