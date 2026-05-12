# Sources des composants éditoriaux blog

Ce dossier est l’espace cible pour les **implémentations actives** des composants éditoriaux blog.

Il ne remplace pas les registres d’exposition :

- `../mdx-components.ts` reste le contrat technique injecté dans les articles MDX ;
- `../core-editorial-components.ts` reste la palette exposée par défaut ;
- `../specific-editorial-components.ts` reste le registre code des composants vivants mais non globaux.

## Structure visée

```txt
sources/
  core/
  specific/
  business/
```

Il n’y a volontairement **pas** de dossier `legacy/` ici.

Tout ce qui est legacy, prototype, remove candidate ou needs investigation doit aller dans `_archive/components/` plutôt que rester dans le runtime applicatif.

## Règle de décision

- composant vraiment actif dans la palette éditoriale → `core/` ;
- composant vivant, assumé, mais non global → `specific/` ;
- composant vivant orienté CTA/conversion → `business/` ;
- composant retiré, prototype, legacy ou non décidé → `_archive/components/`.
