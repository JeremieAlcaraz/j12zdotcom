# Ajouter une sales page pour un produit

Ce guide explique comment donner à un produit du shop sa propre page de vente déclarative (layout + contenu structuré), plutôt que la vue produit générique.

---

## Quand utiliser ça ?

Quand un produit mérite une vraie sales page (formations, coachings, tickets, offres premium).
Les produits sans config tombent automatiquement sur la vue produit standard — aucune action requise de leur côté.

---

## Principe d'architecture (important)

Séparer clairement:

- **Modèle métier** (catalogue): `type` + `offerType`
- **Stratégie de rendu** (UI): template de page déclarative vs vue générique

Recommandation: **ne pas coupler le rendu à `offerType`**.
Utiliser une couche template (registry par slug aujourd'hui, `pageTemplate` possible demain).

Exemples:
- `type=product, offerType=ticket, pageTemplate=sales_ticket`
- `type=product, offerType=templates-notion, pageTemplate=generic_product`
- `type=service, offerType=formation, pageTemplate=sales_formation`

---

## Les 3 fichiers impliqués

```
src/content/shop/mon-produit.md              ← frontmatter du produit (slug, titre, prix…)
src/features/shop/content/pages/
  mon-produit.page.ts                        ← contenu de la page (sections, copy)
src/features/shop/content/
  productPageConfig.ts                       ← registry slug → config (1 ligne à ajouter)
```

---

## Étape 1 — Créer le fichier de config

Créer `pages/mon-produit.page.ts` en s'inspirant d'un existant :

```ts
import type { ProductPageConfig } from '../productPageConfig'

export const monProduitConfig: ProductPageConfig = {
  pageId: 'mon-produit-v1',
  offerType: 'formation', // ou 'coaching' | 'ticket'
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation · Mon thème',
        title: 'Le titre accrocheur de la page.',
        subtitle: 'Le sous-titre qui explique la promesse.',
        microCopy: 'Pour qui ? En une phrase.',
        ctaPrimary: { label: 'Réserver un appel', action: 'booking' },
        ctaSecondary: { label: 'Voir le programme', action: 'anchor', target: 'programme_modules' },
      },
      media: {
        assetKey: 'mon-produit.hero.main',
        alt: 'Visuel hero',
        src: '/ticket-paid.svg', // optionnel, sinon fallback cover produit
      },
    },
    // … autres sections (voir types disponibles ci-dessous)
  ],
}
```

---

## Étape 2 — Enregistrer dans le registry

Dans `productPageConfig.ts`, ajouter une ligne dans `pageConfigRegistry` :

```ts
import { monProduitConfig } from './pages/mon-produit.page'

const pageConfigRegistry: Record<string, ParsedProductPageConfig> = {
  'formation-automatisation-douce': ...,
  'coaching-numerique': ...,
  'mon-produit': productPageConfigSchema.parse(monProduitConfig), // ← ici
}
```

La clé doit correspondre exactement au `slug` du fichier `.md` dans `src/content/shop/`.

---

## Types de sections disponibles

| type | Rendu | Utilisation typique |
|---|---|---|
| `hero` | Titre large + CTAs | Toujours en premier |
| `bulletList` | Liste à coches | "Pour qui", méthode, preuves |
| `beforeAfter` | Cards Avant → Après | Transformation / résultats |
| `modules` | Grille numérotée | Programme, étapes |
| `faq` | Accordion | Questions fréquentes |
| `booking` | Bande CTA accentuée | Milieu de page |
| `finalCta` | Bande CTA de clôture | Toujours en dernier |

Actions CTA supportées:
- `booking` (fallback vers `product.ctaUrl`)
- `anchor`
- `url`
- `checkout` (POST `/bff/checkout` avec slug produit)

Sections avec fond teinté automatique (bleed band) : `bulletList` avec id `for_whom` ou `proofs`, `modules`, `booking`, `finalCta`.

---

## Exemples de référence

- **Formation** : `pages/formation-automatisation-douce.page.ts`
- **Coaching** : `pages/coaching-numerique.page.ts`

---

## Tester

Une fois enregistré, la page est disponible à :
```
/shop/<slug-du-produit>
```

Pour vérifier qu'un produit utilise bien la config declarative (et pas la vue standard), regarder si `hasDeclarativeConfigForProduct(product)` retourne `true` — c'est automatique dès que le slug est dans le registry.
