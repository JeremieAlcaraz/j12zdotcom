/* -------------------------------------------------------------------
   Identité légale de l'éditeur du site (LCEN, RGPD)
   -------------------------------------------------------------------
   Source unique pour /mentions-legales et /confidentialite.
   Un champ `null` s'affiche « à compléter » sur les pages.
-------------------------------------------------------------------- */

export const legalIdentity = {
  name: 'Jérémie Alcaraz',
  status: 'Entrepreneur individuel',
  siren: '844 947 341',
  siret: '844 947 341 00021',
  /** Numéro de déclaration d'activité de l'organisme de formation */
  nda: '76341331134',
  ndaRegion: 'Occitanie',
  /** Adresse postale déclarée au RNE (rue) */
  street: '87 rue Haroun Tazieff' as string | null,
  postalCode: '34090',
  city: 'Montpellier',
  country: 'France',
  phone: '06 23 38 77 04' as string | null,
  email: 'you@example.com',
  publicationDirector: 'Jérémie Alcaraz',
  siteUrl: 'https://jeremiealcaraz.com',
  /** Date de dernière mise à jour des pages légales */
  updatedAt: '16 décembre 2026',
} as const

export const MISSING = 'à compléter'

export function legalAddress(): string {
  const street = legalIdentity.street ?? MISSING
  return `${street}, ${legalIdentity.postalCode} ${legalIdentity.city}, ${legalIdentity.country}`
}

/** Prestataires techniques cités dans les pages légales */
export const providers = {
  cloudflare: {
    name: 'Cloudflare, Inc.',
    address: '101 Townsend Street, San Francisco, CA 94107, États-Unis',
    phone: '+1 888 993 5273',
    url: 'https://www.cloudflare.com/fr-fr/privacypolicy/',
  },
  notion: {
    name: 'Notion Labs, Inc.',
    address: '2300 Harrison Street, San Francisco, CA 94110, États-Unis',
    url: 'https://www.notion.com/notion/privacy',
  },
  resend: {
    name: 'Resend, Inc.',
    address: 'San Francisco, Californie, États-Unis',
    url: 'https://resend.com/legal/privacy-policy',
  },
  stripe: {
    name: 'Stripe Payments Europe, Ltd.',
    address: '1 Grand Canal Street Lower, Grand Canal Dock, Dublin, D02 H210, Irlande',
    url: 'https://stripe.com/fr/privacy',
  },
} as const
