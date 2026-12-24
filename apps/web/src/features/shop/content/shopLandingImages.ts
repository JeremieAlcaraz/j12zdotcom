/**
 * Les cinq images de Jérémie sur /shop : le seul endroit à modifier pour les remplacer.
 * Tout format à fond transparent convient (webp, png, svg). Fichiers dans public/covers/shop/soft-offers/.
 *
 * width / height : dimensions réelles du fichier.
 * visible (hero) : part de la hauteur au-dessus des cartes ; le reste passe derrière elles.
 * place (tuiles) : position et largeur en % de la tuile carrée ; ce qui dépasse est coupé.
 */
type LandingImage = { src: string; alt: string; width: number; height: number }
type TileImage = LandingImage & { place: { left: number; top: number; width: number } }

const folder = '/covers/shop/soft-offers'

export const LANDING_HERO_IMAGE: LandingImage & { visible: number } = {
  src: `${folder}/jeremie-ordinateur.webp`,
  alt: 'Jérémie, souriant, devant son ordinateur portable',
  width: 1108,
  height: 1002,
  visible: 0.88,
}

export const LANDING_TILE_IMAGES = {
  learn: {
    src: `${folder}/jeremie-anime.webp`,
    alt: 'Jérémie, de profil, anime une formation devant une page Notion',
    width: 572,
    height: 1300,
    place: { left: 51.1, top: 12.2, width: 45.6 },
  },
  delegate: {
    src: `${folder}/jeremie-portrait.webp`,
    alt: 'Jérémie, face à toi, derrière un espace Notion en blocs',
    width: 872,
    height: 1207,
    place: { left: -1.1, top: 7.8, width: 88.1 },
  },
  try: {
    src: `${folder}/jeremie-cafe.webp`,
    alt: 'Jérémie, un café entre les mains, à côté d’un Ticket Violet',
    width: 1076,
    height: 1165,
    place: { left: -0.7, top: 11.5, width: 95.6 },
  },
} satisfies Record<string, TileImage>

export const LANDING_CALL_IMAGE: LandingImage = {
  src: `${folder}/formation-notion-final-jeremie-phone.webp`,
  alt: 'Jérémie au téléphone, un combiné rose à la main',
  width: 620,
  height: 775,
}
