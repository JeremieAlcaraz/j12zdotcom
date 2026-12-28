import { DISCOVERY_CALL_URL } from '@features/shop/content/shopLanding'

export const aboutHero = {
  title: 'S’organiser, apprendre et créer avec douceur',
  lead: 'J’aide les esprits curieux à retrouver de la clarté dans le chaos numérique, en gardant leur énergie.',
  portrait: { src: '/images/about/jeremie-portrait.webp', alt: 'Portrait de Jérémie Alcaraz' },
  impact: { label: 'Productivité douce', description: 'Des outils pour respirer un peu mieux.' },
}

export const discoveryCall = { label: 'Réserver un appel découverte', href: DISCOVERY_CALL_URL }

export const trustedBySection = {
  title: 'Ils m’ont fait confiance',
  items: [
    { logoSrc: '/images/about/logos/notion.svg', alt: 'Notion' },
    { logoSrc: '/images/about/logos/docaposte.svg', alt: 'Docaposte' },
    { logoSrc: '/images/about/logos/groupama.svg', alt: 'Groupama' },
    { logoSrc: '/images/about/logos/skillco.svg', alt: 'Skillco' },
    { logoSrc: '/images/about/logos/le-village-by-ca.svg', alt: 'Le Village by CA' },
    { logoSrc: '/images/about/logos/yadulink.svg', alt: 'Yadulink' },
  ],
}

export const aboutPhilosophy = {
  title: '«\u00a0Je ne crois pas à la productivité qui épuise, mais à celle qui soutient.\u00a0»',
  paragraphs: [
    'Mon rapport à la santé, aux limites et au repos a profondément changé ma manière de travailler. Une bonne organisation devrait aider à respirer.',
    'Je conçois des méthodes et des outils qui respectent l’humain avant d’optimiser la machine.',
  ],
  cta: { label: 'Comprendre la productivité douce', href: '/blog/productivite-douce' },
}

export const aboutFragments = {
  title: 'Quelques fragments très moi',
  items: [
    'J’ai longtemps créé des dossiers, des sous-dossiers et des conventions parfaites… avant de tout ranger dans «\u00a0Archive\u00a0».',
    'J’ai l’air calme, mais dans ma tête il y a parfois un petit comité de chats qui court à 200 km/h.',
    'Je préfère les rituels vivants, ceux qu’on ajuste avec son énergie du moment.',
    'J’aime profondément les gens. J’aime aussi disparaître un peu, le temps de recharger mes batteries.',
    'Je voyage souvent : entre les idées, les outils, les villes, les musiques…',
  ],
}

export const aboutLearnersSection = {
  title: 'Celles et ceux que j’accompagne',
  text: 'Derrière chaque session, il y a des déclics, des cafés partagés, des bugs résolus ensemble, et parfois ces petites victoires discrètes qui changent beaucoup de choses.',
  learners: [
    { name: 'Ann Baudoin', imageSrc: '/images/about/learners/ann-baudoin.webp' },
    { name: 'Cécile Jorus', imageSrc: '/images/about/learners/cecile-jorus.webp' },
    { name: 'Delphine Deschamp', imageSrc: '/images/about/learners/delphine-deschamp.webp' },
    { name: 'Joëlle Hoarau', imageSrc: '/images/about/learners/joelle-hoarau.webp' },
    { name: 'Judith Azkienazy', imageSrc: '/images/about/learners/judith-azkienazy.webp' },
  ],
  extraCount: '+100',
}

export const aboutTimelineSection = {
  title: 'Mon petit parcours',
  items: [
    {
      period: 'De 2023 à aujourd’hui',
      title: 'Consultant, formateur, intégrateur et créateur indépendant',
      text: 'J’anime des formations et je crée des outils pour aider à mieux s’organiser, sans s’épuiser.',
    },
    {
      period: 'Depuis 2024',
      title: 'Ateliers en ligne et événements',
      text: 'Notion, IA et productivité douce, pour apprendre ensemble dans un cadre clair et bienveillant.',
    },
    {
      period: 'Avant ça',
      title: 'Me chercher, longtemps',
      text: 'Voyages, reprises d’études, petits boulots par-ci par-là : beaucoup de chemins avant de comprendre ce qui me nourrissait vraiment.',
    },
  ],
}

export const aboutContactCta = {
  title: 'Envie d’y voir plus clair ?',
  text: 'On prend 20 minutes ensemble, et on voit ce qui te ferait du bien.',
}
