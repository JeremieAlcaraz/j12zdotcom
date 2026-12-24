export const shopComponentsRegistry = [
  {
    component: 'DeclarativeProductDetailPage',
    role: 'Page détail déclarative des offres shop, avec sections réutilisables dont avant/après configurable, checklist légère, bloc tarifaire avec CTA optionnel, modules en stepper, duo intervenants enrichi (photos/liens sociaux) et CTA calendrier responsive.',
    source: './DeclarativeProductDetailPage',
    type: 'detail',
  },
  {
    component: 'EditorialClientReview',
    role: 'Carte avis client éditoriale et sourcée pour les pages shop déclaratives.',
    source: './EditorialClientReview',
    type: 'editorial',
  },
  {
    component: 'ProductCard',
    role: 'Carte produit de listing shop avec labels, tags et CTA accessibles pour explorer les offres.',
    source: './ProductCard',
    type: 'listing',
  },
  {
    component: 'ShopListingView',
    role: 'Page /shop : trois entrées (me former, faire installer, m’équiper), toutes les offres publiées, comparatif, FAQ et appel découverte.',
    source: './ShopListingView',
    type: 'listing',
  },
  {
    component: 'NotionOffersComparison',
    role: 'Comparatif court des offres Notion (objectif, format, tarif), chaque ligne mène à sa fiche.',
    source: './NotionOffersComparison',
    type: 'listing',
  },
  {
    component: 'FeaturedScrollSection',
    role: 'Carrousel des offres mises en avant, affiché seulement quand le catalogue est assez fourni pour ne pas répéter la liste.',
    source: './FeaturedScrollSection',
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
  {
    component: 'CalScriptBooker',
    role: 'Embed Cal.com inline avec hauteur responsive et fallback externe pour les CTA de rendez-vous shop.',
    source: './CalScriptBooker',
    type: 'integration',
  },
] as const
