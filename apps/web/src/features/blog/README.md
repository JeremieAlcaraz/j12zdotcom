# blog

## Kind

`content-feature`

## Responsibility

Own blog listing/detail experience, MDX component surface, comments entrypoint, and feed helpers.

## Public API

- No `index.ts` yet (direct imports currently used).

## Boundaries

- Owns:
  - UI/logic specific to `blog`.
- Does not own:
  - Generic shared primitives (`packages/ui` or `src/shared/ui/primitives`).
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
