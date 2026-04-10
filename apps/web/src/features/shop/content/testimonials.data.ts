export type ShopTestimonial = {
  id: string
  quote: string
  author: string
  role?: string
  rating: number
  photo?: string
  offerTypes: Array<'formation' | 'coaching' | 'ateliers'>
  offerSlugs?: string[]
}

export const SHOP_TESTIMONIALS: ShopTestimonial[] = [
  {
    id: 'formation-notion-camille',
    quote: 'J’ai enfin un espace Notion simple et utilisable au quotidien. Je gagne plusieurs heures par semaine.',
    author: 'Camille R.',
    role: 'Freelance',
    rating: 5,
    offerTypes: ['formation'],
    offerSlugs: ['formation-notion'],
  },
  {
    id: 'formation-auto-sarah',
    quote: 'La méthode est claire, progressive et sans jargon. Mes automatisations tournent enfin de manière fiable.',
    author: 'Sarah M.',
    role: 'Entrepreneure',
    rating: 5,
    offerTypes: ['formation'],
    offerSlugs: ['formation-automatisation-douce', 'formation-make', 'formation-n8n'],
  },
  {
    id: 'formation-clarte-marc',
    quote: 'J’ai retrouvé de la clarté et surtout une routine numérique qui tient dans le temps.',
    author: 'Marc D.',
    role: 'Consultant',
    rating: 5,
    offerTypes: ['formation'],
    offerSlugs: ['formation-clarte-numerique'],
  },
  {
    id: 'formation-lucas',
    quote: 'Le résultat dépasse mes attentes. L’approche est chaleureuse et le professionnalisme est au rendez-vous.',
    author: 'Lucas B.',
    role: 'Entrepreneur',
    rating: 5,
    offerTypes: ['formation'],
  },
  {
    id: 'formation-emma',
    quote: 'Une expérience magique du début à la fin. Chaque détail est pensé avec amour et bienveillance.',
    author: 'Emma P.',
    role: 'Chef de projet',
    rating: 5,
    offerTypes: ['formation'],
  },
  {
    id: 'formation-thomas',
    quote: 'J’ai adoré l’univers créé. C’est poétique, rassurant et extrêmement efficace. Une vraie pépite !',
    author: 'Thomas R.',
    role: 'Artiste',
    rating: 4,
    offerTypes: ['formation'],
  },
  {
    id: 'coaching-julie',
    quote: 'Le coaching a débloqué mes points de friction en 2 séances. C’était précis, concret et bienveillant.',
    author: 'Julie A.',
    role: 'Coach',
    rating: 5,
    offerTypes: ['coaching'],
  },
  {
    id: 'atelier-lina',
    quote: 'Atelier ultra pratique, je suis repartie avec une structure actionnable dès le lendemain.',
    author: 'Lina P.',
    role: 'Créatrice',
    rating: 4,
    offerTypes: ['ateliers'],
  },
]
