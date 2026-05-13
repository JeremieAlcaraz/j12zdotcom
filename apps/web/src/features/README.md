# Features contract (`apps/web/src/features`)

## Definition

A top-level feature is an **isolable user-facing slice**:
- an experience, capability, or domain,
- with its own local logic/components,
- and a clear public API.

`features/` is **not** limited to "pure business domains".

Accepted kinds:
- `domain-feature` (ex: `auth`, `shop`, `events`)
- `content-feature` (ex: `blog`)
- `capability-feature` (ex: `search`)
- `page-feature` (exception when explicitly justified)
- `flow-feature` (exception when explicitly justified)

---

## Feature vs non-feature checklist

A top-level folder should pass **at least 4/6**:

1. Has a single clear responsibility (one sentence).
2. Is consumed by one or more routes/experiences.
3. Contains local logic (not only decorative UI).
4. Can evolve independently from other slices.
5. Exposes a stable public API (`index.ts`).
6. Is not better placed in `src/ui`, `src/lib`, or `src/dev`.

If it fails:
- reusable UI primitive/block → `src/ui/...`
- technical service/integration/provider → `src/lib/...`
- internal tooling/showcase/debug helpers → `src/dev/...`

---

## Minimum vital for every top-level feature

Required:

```txt
features/<name>/
  index.ts              # REQUIRED: public API for external imports
  README.md             # REQUIRED: scope, boundaries, usage
  ui/                   # REQUIRED: feature UI components
```

And at least one **logic area** in addition to `ui/`:

```txt
model/ | lib/ | islands/ | another non-UI feature subfolder (e.g. gate/, presentation/, rss/)
```

If a folder has only simple UI without a logic area, it should live in `src/ui` instead of `src/features`.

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

`domain-feature | content-feature | capability-feature | page-feature (exception) | flow-feature (exception)`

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

`features/` is reserved for core product slices (`auth`, `blog`, `events`, `shop`, `search`) that satisfy the minimum vital above.

Move non-core UI slices to:
- `src/ui/...`
Move technical services to:
- `src/lib/...`
Move internal tooling to:
- `src/dev/...`
