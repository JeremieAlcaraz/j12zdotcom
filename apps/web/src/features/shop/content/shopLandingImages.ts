/**
 * Les dessins de Jérémie sur /accompagnement : le seul endroit à modifier pour les remplacer.
 * Tout format à fond transparent convient (svg, webp, png). Fichiers dans public/covers/shop/soft-offers/.
 *
 * width / height : proportions du fichier.
 * place (tuiles) : position et largeur en % de la tuile (540 x 480) ; ce qui dépasse est coupé.
 */
type LandingImage = { src: string; alt: string; width: number; height: number }
type TileImage = LandingImage & { place: { left: number; top: number; width: number } }

const folder = '/covers/shop/soft-offers'

export const LANDING_HERO_IMAGE: LandingImage = {
  src: `${folder}/perso-salut.svg`,
  alt: 'Jérémie, dessiné, te salue',
  width: 900,
  height: 1000,
}

/** Les trois cartes du haut : décor, le titre de la carte dit déjà l'essentiel (alt vide). */
const doorImage = (file: string): LandingImage => ({ src: `${folder}/${file}`, alt: '', width: 368, height: 230 })

export const LANDING_DOOR_IMAGES = {
  learn: doorImage('carte-former-cote-a-cote.svg'),
  delegate: doorImage('carte-installer-chantier.svg'),
  equip: doorImage('carte-equiper-vitrine.svg'),
}

export const LANDING_TILE_IMAGES = {
  learn: {
    src: `${folder}/perso-montre.svg`,
    alt: 'Jérémie, dessiné, montre du doigt une page Notion',
    width: 940,
    height: 1000,
    place: { left: 27.8, top: 12.9, width: 80 },
  },
  delegate: {
    src: `${folder}/perso-tient.svg`,
    alt: 'Jérémie, dessiné, tient un espace Notion en blocs',
    width: 920,
    height: 1000,
    place: { left: 4.1, top: -1.7, width: 92 },
  },
} satisfies Record<string, TileImage>

export const LANDING_CALL_IMAGE: LandingImage = {
  src: `${folder}/perso-allo.svg`,
  alt: 'Jérémie, dessiné, au téléphone',
  width: 720,
  height: 720,
}
