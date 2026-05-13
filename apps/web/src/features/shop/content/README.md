# Declarative product pages (Formation/Coaching/Ticket)

## Visibility model

Shop offers use the canonical split status model from the content schema:

- `editorialStatus: published` → visible in production.
- `editorialStatus: dev | draft | review` → preview/dev only.
- `lifecycleStatus: archived` → hidden everywhere, even in dev preview.
- `lifecycleStatus: active` → active offer lifecycle state.

Do not add a legacy `status` field to shop frontmatter. Visibility is decided by `editorialStatus` + `lifecycleStatus` through `isPublicContent`.

Files:
- `productPageConfig.ts` → schema Zod + resolver
- `pages/*.page.ts` (ex: formation, coaching, ticket)

## Edit content by key

Example: change hero title for formation
- file: `pages/formation.page.ts`
- section id: `hero_main`
- key: `sections[0].content.title`

## Duplicate a page

1. Copy `formation.page.ts` to `formation-v2.page.ts`
2. Change `pageId`
3. Update key content fields (`hero`, `modules`, CTA labels)
4. Wire it in `productPageConfig.ts` (registry slug -> config)

## Visual placeholders

Each hero can reference:
- `media.assetKey` (stable key for design handoff)
- `media.placeholder`
- `media.src` (optional direct image URL/path, fallback to `product.cover`)

Later in T06, keep the same `assetKey` and swap to final assets.
