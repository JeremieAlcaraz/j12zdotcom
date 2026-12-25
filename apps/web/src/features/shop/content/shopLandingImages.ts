/**
 * Les dessins de Jérémie sur /accompagnement : le seul endroit à modifier pour les remplacer.
 * Tout format à fond transparent convient (svg, webp, png). Fichiers dans public/covers/shop/soft-offers/.
 *
 * width / height : proportions du fichier.
 */
type LandingImage = { src: string; alt: string; width: number; height: number }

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

/** Grandes images des trois sections, plein cadre dans leur tuile. */
const tileImage = (file: string, alt: string): LandingImage => ({ src: `${folder}/${file}`, alt, width: 540, height: 480 })

export const LANDING_TILE_IMAGES = {
  learn: tileImage('section-former.svg', 'Jérémie montre à une cliente son espace Notion rangé'),
  delegate: tileImage('section-installer.svg', 'Jérémie remet à une cliente son espace terminé'),
  equip: tileImage('section-equiper.svg', 'Une cliente choisit des templates dans la petite boutique'),
}

export const LANDING_CALL_IMAGE: LandingImage = {
  src: `${folder}/perso-allo.svg`,
  alt: 'Jérémie, dessiné, au téléphone',
  width: 720,
  height: 720,
}
