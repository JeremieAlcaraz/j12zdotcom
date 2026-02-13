/**
 * Blog Feature - Public API
 *
 * Blog posts, articles, and RSS feed management
 */

// UI Components
export { default as ArticleStructuredData } from './ui/ArticleStructuredData.astro'
export { default as BlogCard } from './ui/BlogCard.astro'
export { default as PostSidebar } from './ui/PostSidebar.astro'
export { default as PostSingle } from './ui/PostSingle.astro'

// RSS utilities
export { generateAtomFeed } from './rss/atomFeed'
export { default as remarkHighlight } from './rss/remarkHighlight'
