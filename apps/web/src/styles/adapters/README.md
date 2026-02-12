# Adapters & Button Pilot

Ce dossier sert à découpler les tokens du framework UI.

## Ce qui est déjà en place

- `bridges.css` expose des alias stables `--ds-*` basés sur les tokens `@jeremie/tokens-next`.
- `Button.astro` consomme ces alias et n'utilise plus les classes Daisy `btn*`.

## Activer UnoCSS plus tard (chemin simple)

1. Installer UnoCSS dans `apps/web` (Vite/Astro).
2. Définir des shortcuts/rules Uno en s'appuyant sur `--ds-*`.
3. Remplacer progressivement les classes Daisy dans les composants.
4. Retirer Daisy du projet uniquement quand plus aucun composant n'en dépend.

## Pourquoi c'est utile

- Tu peux changer de framework sans refaire tes tokens.
- La migration devient composant par composant, donc faible risque.

