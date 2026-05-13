# about

## Kind

`page-feature`

## Responsibility

Present the /about experience (story, positioning, credibility sections) as a coherent page slice.

## Public API

- `index.ts` exports `AboutPage`.

## Boundaries

- Owns:
  - UI/logic specific to `about`.
- Does not own:
  - Generic shared primitives (`src/shared/ui`).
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
