# site

## Responsibility

Own web-app surfaces that are global, institutional, editorial, or route-specific but not product/domain features.

## Placement rules

Use `src/site/<surface>` for UI/content that belongs to a named site surface and is not meant to be shared broadly:

- `about/` — `/about` presentation surface.
- `home/` — home page hero/sections.
- `now/` — `/now` surface.
- `contact/` — contact page experience.
- `not-found/` — branded 404 surface.
- `theme/` — theme preview/display surface.
- `shell/`, `seo/`, `config/`, `providers/` — global site infrastructure.

Do not put reusable cross-feature capabilities here. Promote them to `src/shared/ui` once they are consumed by multiple features or site surfaces.

## Import convention

Prefer `@site/<surface>/...` from routes and external callers.
