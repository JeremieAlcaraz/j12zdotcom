# Design Tokens - Guide Express

Objectif: changer une couleur dans le JSON, rebuild, voir le résultat dans le navigateur.

## 1) Modifier le token

Fichier source:

`packages/tokens/src/tokens.json`

Exemple (thème light):

```json
"color-primary": "oklch(67.76% 0.12 355.76)"
```

## 2) Regénérer le CSS

Depuis la racine du repo:

```bash
pnpm -C packages/tokens run build:tokens
```

Ça met à jour automatiquement:

- `packages/tokens/src/tokens.css`
- `packages/tokens/src/themes/light.css`
- `packages/tokens/src/themes/dark.css`
- `packages/tokens/src/typography.css`

## 3) Lancer le site web

```bash
pnpm -C apps/web run dev -- --port 4322
```

## 4) Tester dans le navigateur

Ouvre:

- `http://localhost:4322/dev/button-pilot`

Et voilà: si ton token a changé, le bouton change aussi sans modifier le composant.

## Revenir en arrière rapidement

```bash
git restore packages/tokens/src/tokens.json packages/tokens/src/tokens.css packages/tokens/src/themes/light.css packages/tokens/src/themes/dark.css packages/tokens/src/typography.css
```

