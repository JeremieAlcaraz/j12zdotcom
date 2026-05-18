# now

## Kind

`site-surface`

## Responsibility

Own the /now page experience (current snapshot + archive/history).

## Public API

- `index.ts` exports now page sections.

## Boundaries

- Owns:
  - UI/logic specific to `now`.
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
