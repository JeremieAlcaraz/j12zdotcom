export const shopComponentsRegistry = [
  {
    component: 'ProductCard',
    role: 'Carte produit de listing shop avec labels, tags et CTA accessibles pour explorer les offres.',
    source: './ProductCard',
    type: 'listing',
  },
  {
    component: 'ProductHeroSection',
    role: 'Hero de fiche produit/service avec label de type, composition et CTA principal.',
    source: './sections/ProductHeroSection',
    type: 'detail',
  },
  {
    component: 'EditorialVerticalStepper',
    role: 'Stepper vertical éditorial pour présenter une progression, un format ou un parcours sur les pages shop déclaratives.',
    source: './EditorialVerticalStepper',
    type: 'editorial',
  },
] as const
