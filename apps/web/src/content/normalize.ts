/**
 * Couche de normalisation — temporaire, P1 → P5
 *
 * Convertit les entries legacy (blog, shop, events) en un ContentRecord
 * uniforme, sans toucher aux fichiers .md ni casser le rendu Astro.
 *
 * À supprimer en P6, quand tous les frontmatters sont migrés.
 */

import type { CollectionEntry } from 'astro:content'
import {
  type Theme,
  type Format,
  type Level,
  type Mode,
  type ContentKind,
} from './model'

// ---------------------------------------------------------------------------
// Type unifié
// ---------------------------------------------------------------------------

export type ContentRecord = {
  /** Slug stable, unique dans la table content */
  id: string
  kind: ContentKind
  title: string
  excerpt: string | undefined
  themes: Theme[]
  editorialStatus: 'dev' | 'draft' | 'review' | 'published'
  lifecycleStatus: 'upcoming' | 'past' | 'archived' | 'active' | undefined
  publishedAt: Date | undefined
  /** URL publique Astro — jamais générée depuis le nom de la collection */
  url: string
  image: string | undefined
  format: Format | undefined
  level: Level | undefined
  mode: Mode | undefined
}

// ---------------------------------------------------------------------------
// Normaliseurs par collection
// ---------------------------------------------------------------------------

export function normalizeArticle(
  entry: CollectionEntry<'articles'>
): ContentRecord {
  const d = entry.data

  const themes = d.themes ?? []
  const excerpt = d.excerpt ?? (d.description ? d.description.slice(0, 160) : undefined)

  return {
    id: entry.id,
    kind: 'article',
    title: d.title,
    excerpt,
    themes,
    editorialStatus: d.editorialStatus,
    lifecycleStatus: undefined,
    publishedAt: d.publishedAt ?? d.date,
    url: `/blog/${entry.id}`,
    image: d.image,
    format: d.format,
    level: d.level,
    mode: undefined,
  }
}

export function normalizeOffer(
  entry: CollectionEntry<'offers'>
): ContentRecord {
  const d = entry.data

  const themes = d.themes ?? []
  const excerpt = d.excerpt ?? (d.description ? d.description.slice(0, 160) : undefined)

  return {
    id: entry.id,
    kind: 'offer',
    title: d.title,
    excerpt,
    themes,
    editorialStatus: d.editorialStatus,
    lifecycleStatus: d.lifecycleStatus,
    publishedAt: undefined,
    url: `/shop/${entry.id}`,
    image: d.cover,
    format: undefined,
    level: undefined,
    mode: undefined,
  }
}

export function normalizeEvent(
  entry: CollectionEntry<'events'>
): ContentRecord {
  const d = entry.data

  const themes = d.themes ?? []
  const excerpt = d.excerpt ?? undefined

  return {
    id: entry.id,
    kind: 'event',
    title: d.title,
    excerpt,
    themes,
    editorialStatus: d.editorialStatus,
    lifecycleStatus: d.lifecycleStatus,
    publishedAt: undefined,
    url: `/events/${entry.id}`,
    image: d.image,
    format: d.canonicalFormat,
    level: undefined,
    mode: d.mode,
  }
}

// ---------------------------------------------------------------------------
// Helper générique — normalise n'importe quelle entry
// ---------------------------------------------------------------------------

export function normalizeEntry(
  entry:
    | CollectionEntry<'articles'>
    | CollectionEntry<'offers'>
    | CollectionEntry<'events'>
): ContentRecord {
  switch (entry.collection) {
    case 'articles':
      return normalizeArticle(entry as CollectionEntry<'articles'>)
    case 'offers':
      return normalizeOffer(entry as CollectionEntry<'offers'>)
    case 'events':
      return normalizeEvent(entry as CollectionEntry<'events'>)
  }
}
