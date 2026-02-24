import { useCallback, useEffect } from 'react'
import BlogListingView, { type BlogListingItem } from '@features/blog/ui/BlogListingView'
import { clearCatMessage, dispatchCatMessage } from '@features/shop/lib/catBus'
import { navigate } from 'astro:transitions/client'

export type BlogExperienceProps = {
  items: BlogListingItem[]
}

export const BlogExperience = ({ items }: BlogExperienceProps) => {
  const setCatMessage = useCallback((msg: string | null, durationMs = 0) => {
    if (msg === null) {
      clearCatMessage()
      return
    }
    dispatchCatMessage(msg, durationMs)
  }, [])

  useEffect(() => {
    dispatchCatMessage("Bienvenue 🌸 Moi c'est Purr, ton petit curateur.", 4000)
  }, [])

  const handleItemClick = useCallback(async (item: BlogListingItem) => {
    dispatchCatMessage('Ohhh, tres joli choix ✨', 1200)
    try {
      await navigate(item.href)
    } catch {
      window.location.href = item.href
    }
  }, [])

  return <BlogListingView items={items} onItemClick={handleItemClick} setCatMessage={setCatMessage} />
}

export default BlogExperience
