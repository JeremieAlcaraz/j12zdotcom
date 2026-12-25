import { formatOfferPrice } from '../model/price'
import type { ShopProduct } from '../model/types'

/**
 * Produits de TEST, pour essayer la boutique en local.
 * Chargés par loadShopProducts() en développement seulement : absents du site construit.
 * Aucun n'est achetable. Le préfixe `test-` évite toute rencontre avec une vraie offre.
 */
const testProduct = (
  product: Pick<ShopProduct, 'slug' | 'title' | 'offerType' | 'subtitle' | 'description' | 'priceValue' | 'categories'> &
    Required<Pick<ShopProduct, 'test'>>
): ShopProduct => ({
  ...product,
  id: product.slug,
  type: 'product',
  price: formatOfferPrice(product.priceValue, '€'),
  currency: '€',
  cover: '/ticket-paid.svg',
  gallery: [],
  isNew: false,
  featured: false,
  benefits: [],
})

export const TEST_PRODUCTS: ShopProduct[] = [
  testProduct({
    slug: 'test-crm-starter',
    title: 'CRM Starter',
    offerType: 'templates-notion',
    subtitle: 'Tes clients, tes devis et tes relances au même endroit.',
    description: 'Un suivi client simple dans Notion, sans outil complexe ni abonnement de plus.',
    priceValue: 39,
    categories: ['notion', 'automatisation'],
    test: {
      includes: [
        'Un pipeline de vente en 4 étapes, du prospect au projet archivé',
        'Une fiche par client, avec l’historique de vos échanges',
        'Des relances avec dates et statuts',
        'Un mini guide pour l’installer',
      ],
      idealFor: 'Tu es freelance ou solopreneur et tu veux suivre tes clients sans y passer tes soirées.',
    },
  }),
  testProduct({
    slug: 'test-second-cerveau',
    title: 'Second Cerveau',
    offerType: 'templates-notion',
    subtitle: 'Notes, idées et ressources, enfin rangées ensemble.',
    description: 'Un espace clair pour capturer ce qui te passe par la tête et le retrouver quand tu en as besoin.',
    priceValue: 44,
    categories: ['notion', 'productivite'],
    test: {
      includes: [
        'Une boîte de réception pour tout capturer',
        'Un rangement par projets, domaines, ressources et archives (PARA)',
        'Des vues pour passer de la note à l’action',
      ],
      idealFor: 'Tes infos sont éparpillées un peu partout et tu veux un système qui tient dans la durée.',
    },
  }),
  testProduct({
    slug: 'test-suivi-projets',
    title: 'Suivi Projets',
    offerType: 'templates-notion',
    subtitle: 'Tous tes projets en un coup d’œil, avec la prochaine action.',
    description: 'Une vue d’ensemble de tes projets en cours, avec leurs statuts, leurs dates et la suite à donner.',
    priceValue: 34,
    categories: ['notion', 'organisation'],
    test: {
      includes: [
        'Une vue tableau et une vue calendrier pour chaque projet',
        'Des priorités sur 3 niveaux',
        'Un journal des décisions importantes',
      ],
      idealFor: 'Tu jongles entre plusieurs projets et tu veux garder la tête hors de l’eau.',
    },
  }),
  testProduct({
    slug: 'test-atelier-notion',
    title: 'Atelier Notion',
    offerType: 'ateliers',
    subtitle: 'Deux heures en ligne pour ranger ton espace, en petit groupe.',
    description: 'Un atelier en direct : tu viens avec ton espace Notion, tu repars avec une base plus claire.',
    priceValue: 45,
    categories: ['notion'],
    test: {
      includes: [
        'Deux heures en direct, en petit groupe',
        'Un temps de questions sur ton propre espace',
        'Le replay pour revoir les étapes à ton rythme',
      ],
      idealFor: 'Tu préfères avancer avec d’autres plutôt que seul devant ton écran.',
    },
  }),
]
