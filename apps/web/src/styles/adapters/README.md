# Style Adapters (Progressive Migration)

This folder isolates framework-specific theme wiring from design tokens.

## Current behavior
- Tokens source of truth: `packages/tokens/src/tokens.json`
- Generated CSS tokens: `@jeremie/tokens-next/*`
- Active adapter: `active.css` -> `daisyui-themes.css`

## Why this helps
- You can keep your token model stable while changing framework.
- Switching framework is mostly changing `active.css` and utility classes.

## Switch to UnoCSS (minimal path)
1. Install UnoCSS + Astro/Vite integration.
2. In `active.css`, replace:
   - `@import './daisyui-themes.css';`
   - with `@import './unocss-theme.css';`
3. Move Daisy utility classes gradually to Uno shortcuts/utilities.
4. Keep using `--ds-*` variables from `bridges.css` to avoid hard coupling.

## Switch to Custom Design System
1. In `active.css`, use `@import './custom-ds-theme.css';`
2. Build components using `--component-*` and `--ds-*` variables.
3. Remove Daisy dependency when no Daisy classes remain.

