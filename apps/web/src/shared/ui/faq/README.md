# faq

## Kind

`shared-ui-capability`

## Responsibility

Provide reusable FAQ accordion/SEO experience used across pages and flows.

## Public API

- `@shared/ui/faq`
- Direct subpath imports remain available for Astro/React islands when needed.

## Boundaries

- Owns:
  - Shared UI/logic specific to FAQ rendering and FAQPage JSON-LD integration.
- Does not own:
  - Domain-specific FAQ content (`features/*/content`).
  - Low-level technical services (`src/lib`).
  - Internal tooling (`src/dev`).

## Dependencies

- Depends on:
  - Shared UI/libs as needed.
- Used by:
  - One or more routes/layouts/features (see imports in codebase).

## Notes

- Keep external imports stable through `index.ts` when available.
- If this feature grows, prefer adding `model/`, `lib/`, `islands/` rather than leaking logic elsewhere.
