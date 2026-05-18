# auth

## Kind

`domain-feature`

## Responsibility

Handle authentication-related UX and guards (sign-in/up/out, callback, settings, auth-gated actions).

## Public API

- `index.ts` exports auth gate and auth UI entrypoints.

## Boundaries

- Owns:
  - UI/logic specific to `auth`.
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
