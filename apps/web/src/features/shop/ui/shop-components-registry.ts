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
    component: 'ShopLanding',
    role: 'Page /shop : hero Todoux, trois entrées colorées reliées à leur section, témoignages et choix guidé.',
    source: './ShopLanding.astro',
    type: 'listing',
  },
  {
    component: 'ShopNeedPicker',
    role: 'Phrases à choisir sur /shop : affiche l’offre qui correspond au besoin.',
    source: '../islands/ShopNeedPicker',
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
    role: 'Embed Cal.com inline avec hauteur responsive pour les CTA de rendez-vous shop.',
    source: './CalScriptBooker',
    type: 'integration',
  },
] as const
