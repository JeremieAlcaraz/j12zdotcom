/**
 * Shared Utilities
 *
 * Barrel export for utility functions
 */

// Date utilities
export { default as dateFormat } from './date'

// Text utilities
export { slugify, markdownify, humanize, titleify, plainify, smartTruncate } from './text'

// Content parsing
export { getSinglePage } from './contentParser'

// Sort functions
export { sortByDate, sortByWeight } from './sort'

// Taxonomy utilities
export { getTaxonomy, getAllTaxonomy } from './taxonomy'

// Pagination utilities
export {
  getPageList,
  getPageHref,
  getPrevHref,
  getNextHref,
  makePaginationLinks,
  type PageLink,
  type PaginationLinks,
} from './pagination'

// Keyboard shortcuts
export { keyboardShortcuts, type Shortcut, type ShortcutHandler, type SequenceShortcut } from './keyboardShortcuts'
