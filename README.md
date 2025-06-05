# j12zdotcom

Source of [jeremiealcaraz.com](https://jeremiealcaraz.com): my personal site about soft productivity, with a blog, events, a small shop and a "love coins" gamification layer.

> **Heads-up.** This repository holds the public part of a larger private monorepo: the Astro site, its design system and a few tools. The backend packages the site depends on (`auth`, `db`, `core`, `mailing`, `sdk`) and the admin app are not included, so **it will not install or build as is**. Unpublished content (drafts) is not included either. It is here to be read, not run.

## What's inside

| Path | What it is |
|---|---|
| `apps/web` | The site: Astro with MDX, React, Svelte and Tailwind. Blog, events (with `.ics` export), shop, search, RSS and Atom feeds |
| `packages/ui` | Shared Astro and React components (atoms, molecules, organisms) |
| `packages/tokens` | Design tokens: colors, typography, fonts |
| `packages/email-templates` | Transactional and editorial emails built with React Email |
| `packages/domain` | Shared domain types and rules (articles, events, orders, gamification…) |
| `packages/shared` | Small shared helpers |
| `tools/asset-studio` | Generates the SVG covers of events and shop items from the site content |
| `tools/flat-to-layered-svg` | Experimental pipeline that turns a flat illustration into a clean SVG with named layers |
| `flake.nix` | Nix dev shell and site build |

## Stack

TypeScript · Astro · React · Svelte · Tailwind CSS · React Email · pnpm workspaces · Nix

## License

Code: [MIT](LICENSE). Written content and images (articles, illustrations, photos) remain © Jérémie Alcaraz, all rights reserved.
