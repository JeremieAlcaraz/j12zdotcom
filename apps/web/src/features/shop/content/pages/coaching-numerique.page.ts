import type { ProductPageConfig } from '../productPageConfig'

export const coachingNumeriqueConfig: ProductPageConfig = {
  pageId: 'coaching-v1',
  offerType: 'coaching',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Coaching',
        title: 'Quand tout est prioritaire, on remet du cap, des choix clairs et de l execution.',
        subtitle:
          'Un accompagnement personnalise pour debloquer rapidement ta situation, decider sereinement et avancer avec un plan realiste.',
        microCopy: 'Ideal si tu as deja essaye plusieurs approches sans reussir a tenir.',
        ctaPrimary: { label: 'Reserver une session diagnostic', action: 'booking' },
        ctaSecondary: { label: 'Voir la methode d accompagnement', action: 'anchor', target: 'coaching_method' },
      },
      media: {
        assetKey: 'coaching.hero.main',
        alt: 'Illustration accompagnement coaching',
        placeholder: true,
      },
    },
    {
      id: 'situations',
      type: 'bulletList',
      content: {
        title: 'Le coaching est utile si :',
        items: [
          'Tu te sens en surcharge permanente.',
          'Tes priorites changent chaque semaine.',
          'Tu bloques sur des decisions structurantes.',
          'Ton systeme existe mais ne te soutient plus.',
          'Tu as besoin d un regard externe pour trancher.',
        ],
      },
    },
    {
      id: 'coaching_method',
      type: 'modules',
      content: {
        title: 'Ce qu on fait ensemble',
        items: [
          { title: 'Etape 1 — Diagnostic cible', description: 'Identifier les vrais points de blocage.' },
          { title: 'Etape 2 — Priorisation', description: 'Choisir ce qui cree le plus d impact maintenant.' },
          { title: 'Etape 3 — Execution accompagnee', description: 'Mettre en place, ajuster, consolider.' },
        ],
      },
    },
    {
      id: 'short_term_outcomes',
      type: 'bulletList',
      content: {
        title: 'Resultats attendus a court terme',
        items: [
          'Des decisions prises sur tes sujets cles.',
          'Un plan d action realiste sur 2 a 6 semaines.',
          'Une structure plus lisible pour ton activite.',
          'Des routines adaptees a ton energie.',
        ],
      },
    },
    {
      id: 'offer_format',
      type: 'bulletList',
      content: {
        title: 'Offre et format',
        items: [
          'Session diagnostic initiale.',
          'Pack d accompagnement (3 a 6 sessions).',
          'Support intermediaire asynchrone selon formule.',
          'Tarif communique clairement avant engagement.',
        ],
      },
    },
    {
      id: 'proofs',
      type: 'bulletList',
      content: {
        title: 'Preuves et retours',
        items: [
          'Retours axes transformation : clarte, charge mentale reduite, execution continue.',
          'Approche pragmatique : resultats observables plutot que bonnes intentions.',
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
            q: 'Formation ou coaching : lequel me faut-il ?',
            a: 'Coaching si ta situation demande des decisions contextualisees et un accompagnement direct.',
          },
          {
            q: 'Et si je manque deja de temps ?',
            a: 'On construit un cadre proportionne a ta realite, pas une charge en plus.',
          },
          {
            q: 'Peut-on adapter le format ?',
            a: 'Oui, selon ton niveau d avancement et tes enjeux.',
          },
        ],
      },
    },
    {
      id: 'booking_block',
      type: 'booking',
      content: {
        title: 'Reserve une session diagnostic pour clarifier ta situation.',
        description: 'Objectif : definir le meilleur plan d action avant engagement.',
        ctaPrimary: { label: 'Reserver une session diagnostic', action: 'booking' },
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux avancer avec plus de clarte et moins de friction ?',
        description: 'On demarre par une session diagnostic.',
        ctaPrimary: { label: 'Reserver une session diagnostic', action: 'booking' },
      },
    },
  ],
}
