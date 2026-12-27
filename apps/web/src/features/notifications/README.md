# notifications

## Kind

`capability-feature`

## Responsibility

Provide the site notification inbox experience, starting with a soft local header inbox and keeping room for future persisted notifications.

## Public API

- `index.ts` exports:
  - `HeaderInbox` — messages panel mounted by the site shell account menu and opened through its `ref`.
  - notification model types used by the feature.

## Boundaries

- Owns:
  - Header inbox UI and local interactions.
  - Seed notification content for the V1 static/local experience.
  - Local read/unread, expand, delete, modal, toast, and decorative particle behavior.
- Does not own:
  - `apps/web/src/site/shell/AccountMenu.tsx`, which owns the button, the unread dot and when the inbox shows.
  - Core/BFF notification APIs.
  - SurrealDB persistence or notification preferences.
  - Generic shared UI primitives.

## Dependencies

- Depends on:
  - React islands through Astro.
  - `motion/react` for local transitions.
  - `lucide-react` for icons.
  - DaisyUI and repository design tokens for styling.
- Used by:
  - `apps/web/src/site/shell/AccountMenu.tsx`.

## Notes

- V1 is intentionally static/local and frontend-only.
- UI surfaces use DaisyUI utilities plus colocated token style constants in `ui/styles.ts` for shadows, mixed surfaces, and borders that need `var(--ds-*)` / `color-mix()` values.
- User-facing copy stays French; code identifiers stay English.
- The account menu should import through `@features/notifications` and remain a dumb consumer.
- Component registry guard: this is a new feature and no colocated registry exists yet. If the notification component set grows beyond this small header inbox, consider adding `ui/notifications-components-registry.ts` rather than introducing it prematurely.
