import { Coffee, Anchor, NotebookPen, Map, Smile } from "lucide-react";

export const aboutHero = {
  eyebrow: "Jérémie Alcaraz",
  role: "Formateur & Créateur",
  title: {
    beforeLearning: "S'organiser,",
    learning: "apprendre",
    beforeSoftness: "& créer avec",
    softness: "douceur",
  },
  intro: {
    beforeEmphasis: "J'aide les esprits curieux à naviguer dans le chaos numérique",
    emphasis: "sans se transformer en machine",
    afterEmphasis: "Bienvenue dans mon espace calme.",
  },
  ctas: [
    { label: "Découvrir mon parcours", href: "#parcours", variant: "primary" },
    { label: "Lire mon manifeste", href: "#pourquoi", variant: "secondary" },
  ],
  portrait: {
    src: "/images/about/jeremie-hero.webp",
    alt: "Portrait de Jérémie Alcaraz assis à un bureau dans une lumière douce.",
    label: "Portrait Principal",
    description: "Une présence chaleureuse sous une lumière naturelle de fin d'après-midi.",
  },
  impact: {
    label: "Impact Apprenants",
    description: "Accompagnement quotidien vers la clarté.",
  },
};

export const trustedBySection = {
  title: "Ils m'ont fait confiance (pour certains, chut, c'est sous NDA)",
  items: [
    "Centre de Formation A",
    "École Supérieure B",
    "Studio Créatif C",
    "Collectif D",
    "Entreprises sous NDA",
    "Organisme Partenaire",
    "Association E",
  ],
};

export const aboutPhilosophy = {
  eyebrow: "Mon Manifeste",
  title: {
    beforeHighlight: "Revoir notre rapport à",
    highlight: "l'énergie",
  },
  quote: "Je ne crois pas à la productivité qui brise, mais à celle qui soutient.",
  paragraphs: [
    {
      beforeEmphasis: "Mon rapport à la santé et à mes propres limites a profondément façonné ma vision du travail. J'ai compris que l'énergie n'est pas inépuisable et que la productivité ne devrait jamais être une course contre la montre.",
    },
    {
      beforeEmphasis: "Je conçois des méthodes et des outils qui",
      emphasis: "respectent l'humain",
      afterEmphasis: "avant d'optimiser la machine. Mon but ? Aider les autres à accomplir ce qui compte, sans s'épuiser en chemin.",
    },
  ],
  cta: {
    label: "Découvrir la productivité douce",
    href: "#",
  },
  visual: {
    src: "/images/about/jeremie-manifesto.webp",
    alt: "Jérémie Alcaraz tenant une tasse de café avec un cœur, dans une pause lumineuse et apaisée.",
    label: "Pause consciente",
    description: "Un moment calme pour préserver l'énergie avant de reprendre le fil.",
    note: "L'humain d'abord",
  },
};

export const aboutIcebreakersSection = {
  eyebrow: "Faisons connaissance",
  title: {
    beforeHighlight: "Quelques",
    highlight: "curiosités",
    afterHighlight: "sur moi",
  },
  items: [
    {
      id: 1,
      text: "Je peux passer 2h à optimiser un système… puis tout noter sur un post-it.",
      color: "bg-peach",
      icon: NotebookPen,
      span: "col-span-1 md:col-span-2",
    },
    {
      id: 2,
      text: "J’aime les outils, mais seulement quand ils rendent la vie plus simple.",
      color: "bg-sage",
      icon: Anchor,
      span: "col-span-1",
    },
    {
      id: 3,
      text: "Je crois aux routines souples, pas aux injonctions.",
      color: "bg-lavender",
      icon: Coffee,
      span: "col-span-1",
    },
    {
      id: 4,
      text: "Mon cerveau adore les tableaux, mon corps préfère les siestes.",
      color: "bg-cream border border-ink/10",
      icon: Smile,
      span: "col-span-1 md:col-span-2",
    },
    {
      id: 5,
      text: "Je préfère une organisation imparfaite qui tient, à un système parfait abandonné.",
      color: "bg-honey/40",
      icon: Map,
      span: "col-span-1 md:col-span-3",
    },
  ],
};

export const aboutLearnersSection = {
  learners: [
    { id: 1, initials: "ML", bg: "bg-peach", delay: 0 },
    { id: 2, initials: "JD", bg: "bg-sage", delay: 0.1 },
    { id: 3, initials: "AK", bg: "bg-lavender", delay: 0.2 },
    { id: 4, initials: "PR", bg: "bg-honey", delay: 0.3 },
    { id: 5, initials: "SO", bg: "bg-peach", delay: 0.4 },
    { id: 6, initials: "EB", bg: "bg-sage", delay: 0.5 },
  ],
  extraCount: "+100",
  title: "Mes très chers apprenants",
  quote: {
    beforeFirstEmphasis: "Derrière chaque session, il y a des",
    firstEmphasis: "déclics",
    middle: "des cafés partagés, des bugs résolus ensemble, et souvent de vraies victoires qui rendent le chemin",
    secondEmphasis: "précieux",
  },
};

export const aboutTimelineSection = {
  eyebrow: "Les Jalons",
  title: "Un parcours de transmission",
  items: [
    {
      year: "Aujourd'hui",
      title: "Formateur & Créateur Indépendant",
      desc: "Missions de formation, création d'outils et événements autour de l'organisation.",
    },
    {
      year: "Depuis 3 ans",
      title: "Accompagnement & Pédagogie",
      desc: "Bâtiment de parcours pour des apprenants et accompagnement bienveillant.",
    },
    {
      year: "En continu",
      title: "Missions confidentielles (NDA)",
      desc: "Collaboration avec des entreprises et centres de formation sur des besoins spécifiques.",
    },
    {
      year: "Le point de départ",
      title: "Le besoin de clarté",
      desc: "Comprendre que la productivité devait se faire avec soi-même, et non contre soi.",
    },
  ],
  cta: "Voir mon CV",
};
