# not-found

## Kind

`technical page-feature`

## Responsibility

Own the branded 404 experience UI.

## Public API

- No `index.ts` yet (direct import from route file).

## Boundaries

- Owns:
  - UI/logic specific to `not-found`.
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
