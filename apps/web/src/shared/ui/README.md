# shared/ui

## Responsibility

Own stabilized application UI capabilities shared by multiple features or site surfaces.

## Belongs here

- Cross-domain app components such as `faq` and `rich-content`.
- Shared UI integrations such as `turnstile`.
- App-local primitives only when they are not ready for `packages/ui` yet.

## Does not belong here

- Route-specific institutional sections → `src/site/<surface>`.
- Domain/business UI → `src/features/<domain>/ui`.
- Reusable design-system primitives that should work outside this app → `packages/ui`.

## Import convention

Prefer `@shared/ui/<capability>/...` or the capability barrel when available.
