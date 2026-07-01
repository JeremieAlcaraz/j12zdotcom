# Generated j12z-content production mirror

This directory is generated from the canonical `j12z-content` production export.

```txt
../../j12z-content/exports/j12zdotcom/prod
```

Do not edit files here manually. Regenerate with:

```bash
pnpm --filter @jeremie/web sync:j12z-content
```

Production website content must use the public export (`exportMode: public`) only. The sync script refuses preview exports.

The generated Markdown/MDX files are not wired into Astro collections yet; follow-up issues adapt collections and routes safely.
