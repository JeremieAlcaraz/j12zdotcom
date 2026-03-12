/**
 * Point d'entrée du module Notion
 * Export centralisé pour faciliter les imports
 */

// Service principal
export { NotionNowService, createNotionNowService } from './notionService'

// Types
export type { NotionNowData, NotionConfig, NotionNowPage } from '../model/types'
export { NotionError } from '../model/types'

// Utilitaires (si besoin plus tard)
export { createNotionClient } from './notionClient'
export { mapNotionPageToNowData, findCurrentPage } from './notionMappers'
