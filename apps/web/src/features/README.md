# Features contract (`apps/web/src/features`)

## Definition

A top-level feature is an **isolable user-facing slice**:
- an experience, capability, or domain,
- with its own local logic/components,
- and a clear public API.

`features/` is **not** limited to "pure business domains".

Accepted kinds:
- `page-feature` (ex: `about`, `contact`, `now`, `not-found`)
- `domain-feature` (ex: `auth`, `shop`, `events`)
- `content-feature` (ex: `blog`)
- `capability-feature` (ex: `search`, `faq`)
- `flow-feature` (ex: `testimonials`)

---

## Feature vs non-feature checklist

A top-level folder should pass **at least 4/6**:

1. Has a single clear responsibility (one sentence).
2. Is consumed by one or more routes/experiences.
3. Contains local logic (not only decorative UI).
4. Can evolve independently from other slices.
5. Exposes a stable public API (`index.ts`).
6. Is not better placed in `shared/ui`, `lib`, or `dev`.

If it fails:
- reusable UI primitive/block → `src/shared/ui/...`
- technical service/integration/provider → `src/lib/...`
- internal tooling/showcase/debug helpers → `src/dev/...`

---

## Required skeleton for every top-level feature

```txt
features/<name>/
  index.ts              # REQUIRED: public API for external imports
  README.md             # REQUIRED: scope, boundaries, usage
  ui/                   # REQUIRED: feature UI components
  model/                # OPTIONAL: types/schemas/mappers
  lib/                  # OPTIONAL: internal pure logic/helpers
  islands/              # OPTIONAL: hydrated interactive components
```

Minimal valid feature:

```txt
features/<name>/
  index.ts
  README.md
  ui/
```

---

## Import rules

- Prefer importing through `@features/<name>` (barrel) from outside the feature.
- Keep deep imports (`@features/<name>/...`) for internal composition or exceptional cases.
- Do not place generic shared components in a feature.
- A feature must not depend on `src/dev`.

---

## README template for a feature

```md
# <feature-name>

## Kind

`page-feature | domain-feature | content-feature | capability-feature | flow-feature`

## Responsibility

One-sentence responsibility.

## Public API

- `index.ts` exports:
  - ...

## Boundaries

- Owns:
  - ...
- Does not own:
  - ...

## Dependencies

- Depends on:
  - ...
- Used by:
  - routes/components...

## Notes

- Specific conventions, caveats, migrations.
```

---

## Current direction (2026-05)

Keep rich page features in `features/`.
Only move technical/shared/tooling "intruders" to:
- `src/shared/ui/...`
- `src/lib/...`
- `src/dev/...`
