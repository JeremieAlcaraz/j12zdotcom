import type { ProductPageConfig } from '../productPageConfig'

export const formationPageConfig: ProductPageConfig = {
  pageId: 'formation-v1',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation',
        title: 'Passe d un systeme numerique subi a une organisation claire, stable et legere.',
        subtitle:
          'Une formation pratique pour trier tes outils, structurer ton quotidien et gagner en autonomie — sans complexite inutile.',
        microCopy: 'Pensee pour independants, createurs et petites equipes.',
        ctaPrimary: { label: 'Reserver un appel decouverte', action: 'booking' },
        ctaSecondary: { label: 'Voir le programme', action: 'anchor', target: 'programme_modules' },
      },
      media: {
        assetKey: 'formation.hero.main',
        alt: 'Illustration de clarification numerique',
        placeholder: true,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Cette formation est faite pour toi si :',
        items: [
          'Tu changes souvent d outils sans stabiliser ton systeme.',
          'Tu perds du temps a retrouver les bonnes infos.',
          'Ton organisation depend trop de ta memoire.',
          'Tu veux un cadre clair sans usine a gaz.',
          'Tu cherches une methode reutilisable en autonomie.',
        ],
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Resultats concrets',
        items: [
          { before: 'Dispersion', after: 'Priorites claires' },
          { before: 'Charge mentale elevee', after: 'Systeme lisible et durable' },
          { before: 'Decision lente', after: 'Execution plus fluide' },
        ],
      },
    },
    {
      id: 'programme_modules',
      type: 'modules',
      content: {
        title: 'Programme',
        items: [
          { title: 'Module 1 — Clarifier', description: 'Diagnostic des frictions et des priorites reelles.' },
          { title: 'Module 2 — Simplifier', description: 'Nettoyage des outils et decisions structurantes.' },
          { title: 'Module 3 — Structurer', description: 'Mise en place d un systeme actionnable au quotidien.' },
          { title: 'Module 4 — Stabiliser', description: 'Rituels et ajustements pour tenir dans le temps.' },
        ],
        ctaInline: { label: 'Je veux ce programme', action: 'booking' },
      },
    },
    {
      id: 'method_pedagogique',
      type: 'bulletList',
      content: {
        title: 'Methode pedagogique',
        items: [
          'Parcours guide, pas a pas.',
          'Exercices directement appliques a ton contexte.',
          'Supports reutilisables (templates + checklists).',
          'Approche moins mais mieux : chaque element doit etre utile.',
        ],
      },
    },
    {
      id: 'proofs',
      type: 'bulletList',
      content: {
        title: 'Preuves et credibilite',
        items: [
          'Methode testee sur des cas reels solo et petites equipes.',
          'Livrables actionnables des la premiere semaine.',
          'Approche orientee impact concret (temps gagne, clarte, continuite).',
        ],
      },
    },
    {
      id: 'faq_main',
      type: 'faq',
      content: {
        title: 'FAQ',
        items: [
          {
            q: 'Faut-il deja etre bon en outils ?',
            a: 'Non. La formation est progressive et accessible.',
          },
          {
            q: 'Combien de temps faut-il prevoir ?',
            a: 'Compter 2 a 3 heures par semaine pour bien appliquer.',
          },
          {
            q: 'Formation ou coaching : comment choisir ?',
            a: 'Formation si tu veux une methode replicable. Coaching si tu veux du sur-mesure sur des enjeux specifiques.',
          },
        ],
      },
    },
    {
      id: 'booking_block',
      type: 'booking',
      content: {
        title: 'On verifie ensemble si la formation est le bon format pour toi.',
        description: 'Appel decouverte sans engagement.',
        ctaPrimary: { label: 'Reserver un appel decouverte', action: 'booking' },
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux une organisation plus simple, plus claire, plus durable ?',
        description: 'Reserve un appel decouverte et repars deja avec une direction nette.',
        ctaPrimary: { label: 'Reserver un appel decouverte', action: 'booking' },
      },
    },
  ],
}
