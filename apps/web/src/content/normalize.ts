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
  toThemes,
  toExcerpt,
  draftToStatus,
  isPastToStatus,
  type Theme,
  type Format,
  type Level,
  type Mode,
  type Status,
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
  status: Status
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

  // Themes : canonical d'abord, sinon convertit les categories legacy
  const themes =
    d.themes && d.themes.length > 0 ? d.themes : toThemes(d.categories ?? [])

  // Status : canonical d'abord, sinon derive de draft
  const status = d.status ?? draftToStatus(d.draft)

  // Excerpt : canonical d'abord, sinon tronque description
  const excerpt =
    d.excerpt ??
    (d.description ? toExcerpt(d.description) : undefined)

  return {
    id: entry.id,
    kind: 'article',
    title: d.title,
    excerpt,
    themes,
    status,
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

  const themes =
    d.themes && d.themes.length > 0 ? d.themes : toThemes(d.categories ?? [])

  const status = d.status ?? draftToStatus(d.draft)

  const excerpt =
    d.excerpt ??
    d.summary ??
    (d.description ? toExcerpt(d.description) : undefined)

  return {
    id: entry.id,
    kind: 'offer',
    title: d.title,
    excerpt,
    themes,
    status,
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

  const themes =
    d.themes && d.themes.length > 0
      ? d.themes
      : toThemes(d.category ? [d.category] : [])

  // Status : canonical d'abord, sinon calculé depuis eventDate, sinon isPast legacy
  const status: Status =
    d.status ??
    (d.eventDate
      ? new Date(d.eventDate) < new Date() ? 'past' : 'upcoming'
      : isPastToStatus(d.isPast))

  const excerpt = d.excerpt ?? undefined

  return {
    id: entry.id,
    kind: 'event',
    title: d.title,
    excerpt,
    themes,
    status,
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
