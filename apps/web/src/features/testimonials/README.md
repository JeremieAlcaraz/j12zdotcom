# testimonials

## Kind

`flow-feature`

## Responsibility

Own testimonial collection wizard flow and step-specific UI.

## Public API

- No `index.ts` yet (direct imports currently used).

## Boundaries

- Owns:
  - UI/logic specific to `testimonials`.
- Does not own:
  - Reusable transverse app UI (`src/shared/ui`) and design-system primitives (`packages/ui`).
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
