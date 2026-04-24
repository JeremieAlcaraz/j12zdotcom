# FAQ feature

Architecture actuelle (phase 2) :
- `ui/FaqSection.astro` → orchestrateur Astro (section plug-and-play)
- `islands/FaqAccordionIsland.tsx` → interaction/animations Motion + a11y
- `types.ts` → contrat de données FAQ (`FaqItem`)

Compatibilité phase 1 conservée :
- `ui/SmoothSeoFaqSection.tsx` (wrapper de compat vers l'island)

## Usage Astro

```astro
---
import FaqSection from '@features/faq/ui/FaqSection.astro'

const items = [
  { id: 'q1', question: 'Question ?', answer: 'Réponse.' },
]
---

<FaqSection title="FAQ" items={items} />
```

## Usage React (ex: shop)

```tsx
import FaqAccordionIsland from '@features/faq/islands/FaqAccordionIsland'

<FaqAccordionIsland title="FAQ" items={items} withJsonLd />
```

## SEO

Le JSON-LD est centralisé via `buildFaqPageSchema` dans:
- `apps/web/src/site/seo/structuredData.ts`
