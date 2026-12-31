/**
 * Les dessins de Jérémie sur /accompagnement : le seul endroit à modifier pour les remplacer.
 * Tout format à fond transparent convient (svg, webp, png). Fichiers dans public/covers/shop/soft-offers/.
 *
 * width / height : proportions du fichier.
 */
export type LandingImage = { src: string; alt: string; width: number; height: number }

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

/** Les deux cartes de /accompagnement et l'en-tête de /accompagnement/ia. */
const sceneImage = (file: string, alt: string): LandingImage => ({ ...doorImage(file), alt })

export const LANDING_TOPIC_IMAGES = {
  notion: sceneImage('notion-range.svg', 'Jérémie montre un espace Notion bien rangé'),
  ai: sceneImage('ia-duo.svg', 'Jérémie et un petit robot travaillent au même bureau'),
}

/** Page Intégration (/shop/integration-notion) : avant / après, puis une étape par dessin (alt vide, le titre suffit). */
export const LANDING_BEFORE_AFTER_IMAGE = sceneImage('avant-apres.svg', 'Des notes en vrac deviennent un espace bien rangé')

const stepImage = (name: string): LandingImage => ({ src: `${folder}/etape-${name}.svg`, alt: '', width: 200, height: 146 })

export const LANDING_STEP_IMAGES = {
  diagnose: stepImage('diagnostiquer'),
  design: stepImage('dessiner'),
  install: stepImage('installer'),
  automate: stepImage('automatiser'),
  handOver: stepImage('transmettre'),
}

/** Les quatre niveaux de /accompagnement/ia : décor, le titre du niveau suffit (alt vide). */
export const LANDING_AI_IMAGES = {
  understand: doorImage('ia-comprendre.svg'),
  practise: doorImage('ia-pratiquer.svg'),
  test: doorImage('ia-tester.svg'),
  build: doorImage('ia-construire.svg'),
}

/** Page /accompagnement/ateliers-ia : l'en-tête (repris sur /accompagnement/ia), puis une image par atelier (alt vide). */
export const WORKSHOP_HERO_IMAGE: LandingImage = {
  src: `${folder}/atelier-visio.svg`,
  alt: 'Jérémie anime un atelier en visio, un petit robot salue à côté de l’écran',
  width: 600,
  height: 420,
}

export const WORKSHOP_IMAGES = {
  start: doorImage('atelier-debut.svg'),
  assistant: doorImage('atelier-assistant.svg'),
  agent: doorImage('atelier-agent.svg'),
}

/** Page Coaching (/shop/coaching-notion) : décor, le titre voisin suffit (alt vide). */
const planImage = (name: string): LandingImage => ({ src: `${folder}/coaching-${name}.svg`, alt: '', width: 368, height: 200 })
const coachingStepImage = (name: string): LandingImage => ({ ...planImage(name), width: 200, height: 130 })

export const COACHING_IMAGES = {
  session: planImage('session'),
  pack: planImage('carnet'),
  question: coachingStepImage('question'),
  date: coachingStepImage('date'),
  workspace: coachingStepImage('espace'),
  formation: doorImage('carte-former.svg'),
}

/** Page Formation (/shop/formation-notion) : décor, le titre voisin suffit (alt vide). */
const formationImage = (name: string): LandingImage => ({ src: `${folder}/formation-${name}.svg`, alt: '', width: 320, height: 230 })
const moodImage = (name: string): LandingImage => ({ ...formationImage(name), width: 480, height: 270 })

export const FORMATION_IMAGES = {
  before: moodImage('avant'),
  after: moodImage('apres'),
  declutter: formationImage('epuration'),
  build: formationImage('architecture'),
  soften: formationImage('douceur'),
}

/** Page Communication IA (/shop/formation-communication-ia) : l'en-tête, puis le décor (alt vide). */
export const COMMUNICATION_HERO_IMAGE: LandingImage = {
  src: `${folder}/ia-equipe.svg`,
  alt: 'Une cliente, un petit robot et Jérémie autour d’une table, avec des courriers qui circulent',
  width: 640,
  height: 400,
}

const communicationImage = (name: string, width: number, height: number): LandingImage => ({
  src: `${folder}/communication-${name}.svg`,
  alt: '',
  width,
  height,
})

export const COMMUNICATION_IMAGES = {
  before: communicationImage('avant', 480, 250),
  after: communicationImage('apres', 480, 250),
  frame: communicationImage('cadrer', 200, 140),
  secure: communicationImage('securiser', 200, 140),
  build: communicationImage('construire', 200, 140),
  handOver: communicationImage('transmettre', 200, 140),
  kit: communicationImage('mallette', 480, 420),
}
