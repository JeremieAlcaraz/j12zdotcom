# shop

## Kind

`domain-feature`

## Responsibility

Own shop catalog/product/ticketing experiences and shop-specific UI/model/presentation logic.

## Public API

- `index.ts` exports shop entrypoints.

## Boundaries

- Owns:
  - UI/logic specific to `shop`.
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
