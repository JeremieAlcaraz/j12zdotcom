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
    role: 'Page /accompagnement/notion : hero avec Jérémie, trois entrées colorées reliées à leur section, témoignages et accordéon Allô. Images à changer dans content/shopLandingImages.ts.',
    source: './ShopLanding.astro',
    type: 'listing',
  },
  {
    component: 'AccompagnementHub',
    role: 'Page /accompagnement : choix entre Notion et IA, aide au choix, avis et bande Ticket Rose.',
    source: './AccompagnementHub.astro',
    type: 'listing',
  },
  {
    component: 'AccompagnementIa',
    role: 'Page /accompagnement/ia : quatre niveaux, offre équipe, règles et questions. Textes dans content/accompagnementIa.ts.',
    source: './AccompagnementIa.astro',
    type: 'listing',
  },
  {
    component: 'IntegrationNotionPage',
    role: 'Page de vente /shop/integration-notion : étapes, livrables, questions et agenda Cal.com. Textes dans content/integrationNotion.ts.',
    source: './IntegrationNotionPage.astro',
    type: 'detail',
  },
  {
    component: 'ShopReviews',
    role: 'Bloc d’avis clients partagé par les pages d’accompagnement.',
    source: './ShopReviews.astro',
    type: 'listing',
  },
  {
    component: 'ShopTicketBand',
    role: 'Bande Ticket Rose gratuit partagée par le choix et la page IA.',
    source: './ShopTicketBand.astro',
    type: 'listing',
  },
  {
    component: 'ShopLandingDrawings',
    role: 'Dessins SVG réutilisables de /shop : fenêtre Notion, blocs et étoile.',
    source: './ShopLandingDrawings.astro',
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
