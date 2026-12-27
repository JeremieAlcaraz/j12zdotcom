# not-found

## Kind

`technical site-surface`

## Responsibility

Own the branded 404 experience UI.

## Public API

- `NotFoundPage`: page hero (text, links, detective cat). Static HTML, animated in CSS only.

## Boundaries

- Owns:
  - UI/logic specific to `not-found`.
- Does not own:
  - Reusable transverse app UI (`src/shared/ui`) and design-system primitives (`packages/ui`).
  - Low-level technical services (`src/lib`).
  - Internal tooling (`src/dev`).

## Dependencies

- Depends on:
  - Shared app UI/libs as needed.
- Used by:
  - The owning route or layout (see imports in codebase).

## Notes

- Keep external imports stable through `index.ts` when available.
- If this surface grows, keep its page-specific code colocated here; promote only genuinely transverse pieces to `src/shared/ui`.
