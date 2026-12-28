# Ajouter une sales page pour un produit

Ce guide explique comment donner à un produit du shop sa propre page de vente déclarative (layout + contenu structuré), plutôt que la vue produit générique.

---

## Quand utiliser ça ?

Quand un produit mérite une vraie sales page (formations, coachings, tickets, offres premium).
Les produits sans config tombent automatiquement sur la vue produit standard — aucune action requise de leur côté.

Exceptions : `integration-notion` (`ui/IntegrationNotionPage.astro`, textes dans `content/integrationNotion.ts`), `coaching-notion` (`ui/CoachingNotionPage.astro`, textes dans `content/coachingNotion.ts`), `formation-notion` (`ui/FormationNotionPage.astro`, textes dans `content/formationNotion.ts`) et `formation-communication-ia` (`ui/CommunicationIaPage.astro`, textes dans `content/communicationIa.ts`) ont leur propre page Astro, branchée dans `src/pages/shop/[slug].astro`.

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
  offerType: 'formation', // ou 'coaching' | 'integration' | 'ticket'
  layout: 'editorial', // optionnel : 'editorial' (défaut des formations) | 'standard'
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
| `booking` | Bande CTA accentuée | Ancien pattern, à éviter pour les nouveaux flows booking |
| `calendarCtb` | CTA + embed Cal.com | Rendez-vous découverte / contact projet |
| `finalCta` | Bande CTA de clôture | Toujours en dernier |
| `duoInstructors` | Deux intervenants incarnés | Co-animation, co-branding, affiliations |
| `testimonials` | Avis clients | Preuve sociale manuelle ou résolue automatiquement |

### Variantes déclaratives utiles

Certaines sections ont des modes d’affichage pour éviter de créer un composant spécifique à chaque offre :

| Section | Champ | Valeurs | Usage |
|---|---|---|---|
| `modules` | `content.display` | `grid` \| `stepper` | `stepper` pour un parcours narratif ou 6–8 étapes scannables |
| `bulletList` | `content.display` | `list` \| `checklist` \| `pricing` | `pricing` pour un bloc tarifaire simple avec notes prudentes |

Actions CTA supportées:
- `booking` (doit être accompagné d’un chemin `calendarCtb` valide)
- `anchor`
- `url`
- `checkout` (POST `/bff/checkout` avec slug produit ; compte connecté obligatoire, sinon passage par la connexion puis retour sur la page)
- `redeemCoins` (conversion Love Coins → ticket, pour les offres compatibles)

Sections avec fond teinté automatique (bleed band) : `bulletList` avec id `for_whom` ou `proofs`, `modules`, `booking`, `finalCta`.

---

## Pattern service co-brandé / formation-action

`formation-communication-ia` a depuis sa propre page Astro ; les sections décrites ici restent disponibles.

Utiliser ce pattern quand la page décrit un service vivant, co-animé ou sur projet, plutôt qu’un produit standard. L’objectif est de rester **déclaratif** sans créer de route Astro dédiée.

### Pages /accompagnement et /shop

La boutique `/shop` liste seule toutes les offres publiées. `/accompagnement` fait choisir entre `/accompagnement/notion` (`shopLanding.ts`) et `/accompagnement/ia` (`accompagnementIa.ts`), composées à la main ; noms et prix viennent des offres. Une nouvelle offre publiée doit y être ajoutée : `shopOffers.test.mjs` échoue sinon.

### Frontmatter SEO et listing

Le frontmatter garde un `title` court pour les cartes et l’UI, puis peut fournir des métadonnées de partage plus explicites :

```yaml
title: Communication IA
meta_title: Formation-action Communication & IA | Jérémie Alcaraz
meta_description: Un parcours concret pour intégrer l’IA dans vos tâches de communication, d’organisation et d’administration, avec un accompagnement humain et prudent.
seoImage: '/covers/shop/soft-offers/formation-communication-ia-og.jpg'
description: Une formation-action pour intégrer l’IA dans vos tâches de communication, d’organisation et d’administration, sans perdre la main.
cover: '/covers/shop/soft-offers/formation-automatisation-douce.webp'
ctaLabel: Discuter du projet
ctaUrl: https://cal.com/jeremiealcaraz/rdv-decouverte-communication-ia
```

Conventions :

- `title` reste court : il sert au listing, aux filtres et au rendu client.
- `meta_title`, `meta_description` et `seoImage` sont optionnels, mais recommandés pour les pages service publiées.
- `seoImage` peut être différent de `cover` : `cover` sert au shop, `seoImage` au partage social 1200×630.
- La description SEO doit rester crédible et non surprometteuse.

### Duo d’intervenants

Utiliser `duoInstructors` quand l’offre est co-animée :

```ts
{
  id: 'instructors_main',
  type: 'duoInstructors',
  content: {
    title: 'Deux regards complémentaires',
    intro: 'Un accompagnement à deux voix.',
    members: [
      {
        name: 'Richard Préau',
        role: 'Communication & stratégie éditoriale',
        affiliation: 'Ulysse le chat',
        affiliationLink: { label: 'ulysselechat.fr', href: 'https://ulysselechat.fr/' },
        photo: '/images/shop/instructors/richard-preau.jpg',
        photoWebp: '/images/shop/instructors/richard-preau.webp',
        photoAlt: 'Portrait de Richard Préau',
        description: 'Ce qu’il apporte au parcours.',
        focus: ['Communication', 'Positionnement', 'Usage terrain'],
        socialLinks: [{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/…', icon: 'linkedin' }],
      },
      // second membre
    ],
  },
}
```

Contraintes :

- exactement 2 membres ;
- `focus` entre 1 et 4 entrées ;
- photos optimisées sous `public/images/shop/instructors/` si elles sont utilisées ;
- liens externes complets et accessibles.

### Parcours long : `modules.display = "stepper"`

Pour un parcours de formation-action en plusieurs étapes, préférer :

```ts
{
  id: 'training_journey',
  type: 'modules',
  content: {
    title: 'Le parcours en 8 étapes',
    display: 'stepper',
    items: [
      { title: 'Cadrer les usages', description: 'Identifier les situations utiles avant les outils.' },
      // …
    ],
  },
}
```

`stepper` évite une grille dense de cartes et donne un rythme plus pédagogique sur mobile comme desktop.

### Tarif / financement prudent : `bulletList.display = "pricing"`

Pour une offre sur devis ou avec un prix de départ :

```ts
{
  id: 'pricing_main',
  type: 'bulletList',
  content: {
    title: 'Format et tarif',
    display: 'pricing',
    priceLabel: 'À partir de 3000 €',
    priceSubtext: 'pour 3 mois d’accompagnement',
    items: [
      'Programme ajusté après un échange de cadrage.',
      'Financement OPCO ou CPF étudiable au cas par cas selon éligibilité.',
    ],
    note: 'Le devis final dépend du format retenu.',
  },
}
```

Champs optionnels du bloc : `priceEyebrow` (remplace « Budget indicatif ») et `ctaInline` (bouton sous le prix).

Offre sans prix public : `priceType: quote` dans le frontmatter. Elle affiche « Sur devis » et le checkout la refuse.

Règle éditoriale : rester prudent. Éviter les promesses de financement garanties ; préférer “peut être étudié”, “au cas par cas”, “selon votre situation / éligibilité”.

### Booking : `calendarCtb`

Pour les services nécessitant un rendez-vous découverte, utiliser `calendarCtb` plutôt qu’une section `booking` classique :

```ts
{
  id: 'calendar_ctb_main',
  type: 'calendarCtb',
  content: {
    title: 'On regarde si ce parcours est adapté ?',
    description: 'Un échange court pour comprendre votre contexte.',
    calLink: 'jeremiealcaraz/rdv-decouverte-communication-ia',
    calNamespace: 'rdv-decouverte-communication-ia',
    embedTitle: 'Prendre rendez-vous',
    embedMinHeight: 620,
    ctaFallback: {
      label: 'Ouvrir le calendrier',
      action: 'url',
      href: 'https://cal.com/jeremiealcaraz/rdv-decouverte-communication-ia',
    },
  },
}
```

Le schéma impose un chemin de réservation valide dès qu’un CTA `booking` existe : `calendarCtb.content.calLink`, `calEmbedUrl` ou `ctaFallback`.

### Limites du pattern

- Ne pas créer de route custom tant que les sections déclaratives couvrent le besoin.
- Ne pas hardcoder un wording propre à une offre dans les composants UI partagés.
- Ne pas multiplier les cartes si un `stepper`, une checklist ou un bloc pricing suffit.
- Pour un nouveau type de section, mettre à jour `productPageConfig.ts`, `DeclarativeProductDetailPage.tsx` et le registre des composants shop si un composant UI est créé/modifié.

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
