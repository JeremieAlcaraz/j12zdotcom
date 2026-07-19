# events

## Kind

`domain-feature`

## Responsibility

Own event discovery/detail experiences and event-specific UI flows (calendar, comments, share, ticket prompts).

## Public API

- `index.ts` exports event UI + related types.
- `TelegramEventsChannelCta` is the optional reusable CTA for the canonical Telegram Events channel.

## Boundaries

- Owns:
  - UI/logic specific to `events`.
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
