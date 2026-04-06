# Shop UI Sections Library

Composants réutilisables extraits du legacy ProductDetailPage.

## Sections disponibles

### `MediaDeck`
Galerie interactive de cartes empilées (swipe pour feuilleter).
- Props: `product: ShopProduct`, `setCatMessage: (msg: string) => void`
- Utilisation: hero de page produit, galerie visuelle.

### `ProductHeroSection`
Section hero complète: info produit + MediaDeck + stats + CTA achat.
- Props: `product`, `entered`, `revealStyle`, `onBuy`, `isLoading`, `onBack`, `setCatMessage`
- Utilisation: page détail produit avec animations d'entrée.

### `ProductConceptSection`
Section "Le concept" avec texte + vidéo intégrée.
- Props: `revealStyle`, `videoUrl`, `videoPoster`, `eyebrow?`, `title?`, `paragraphs?`
- Utilisation: bloc descriptif avec média vidéo.

### `ProductTechSpecsSection`
Section "Fiche technique" avec 3 cartes configurables.
- Props: `revealStyle`, `eyebrow?`, `title?`, `subtitle?`, `cards: TechCard[]`
- `TechCard = { icon: 'layers'|'heart'|'zap', title: string, tag: string, content: ReactNode }`
- Utilisation: specs techniques, features, datasheet.

## Comment réutiliser

```tsx
import { ProductConceptSection, ProductTechSpecsSection } from '@features/shop/ui/sections'
import type { TechCard } from '@features/shop/ui/sections'
```

## Architecture

```
ui/sections/
  index.ts                      → barrel exports
  MediaDeck.tsx                 → galerie cartes swipe
  ProductHeroSection.tsx        → hero complet produit
  ProductConceptSection.tsx     → bloc concept + vidéo
  ProductTechSpecsSection.tsx   → bloc fiches techniques
```
