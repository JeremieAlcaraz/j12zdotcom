# now

## Kind

`page-feature`

## Responsibility

Own the /now page experience (current snapshot + archive/history).

## Public API

- `index.ts` exports now page sections.

## Boundaries

- Owns:
  - UI/logic specific to `now`.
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
