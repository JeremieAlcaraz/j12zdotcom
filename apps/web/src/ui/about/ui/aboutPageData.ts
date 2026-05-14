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
    beforeEmphasis: "J’aide les esprits curieux à retrouver de la clarté dans le chaos numérique,",
    emphasis: "sans sacrifier leur énergie",
    afterEmphasis: "Ici, les outils restent au service de l’humain.",
  },
  ctas: [
    { label: "Découvrir mon parcours", href: "#parcours", variant: "primary" },
    { label: "Lire ma philosophie", href: "#pourquoi", variant: "secondary" },
  ],
  portrait: {
    src: "/images/about/jeremie-hero.webp",
    alt: "Portrait de Jérémie Alcaraz assis à un bureau dans une lumière douce.",
    label: "Portrait Principal",
    description: "Une présence chaleureuse sous une lumière naturelle de fin d'après-midi.",
  },
  impact: {
    label: "Productivité douce",
    description: "Des outils pour respirer un peu mieux.",
  },
};

export const trustedBySection = {
  title: "Ils m'ont fait confiance",
  items: [
    { name: "Notion", logoSrc: "/images/about/logos/notion.svg", alt: "Logo Notion" },
    { name: "Docaposte", logoSrc: "/images/about/logos/docaposte.svg", alt: "Logo Docaposte" },
    { name: "Groupama", logoSrc: "/images/about/logos/groupama.svg", alt: "Logo Groupama" },
    { name: "Skillco", logoSrc: "/images/about/logos/skillco.svg", alt: "Logo Skillco" },
    { name: "Le Village by CA", logoSrc: "/images/about/logos/le-village-by-ca.svg", alt: "Logo Le Village by CA" },
    { name: "Yadulink", logoSrc: "/images/about/logos/yadulink.svg", alt: "Logo Yadulink" },
  ],
};

export const aboutPhilosophy = {
  eyebrow: "Ma philosophie",
  title: {
    beforeHighlight: "Revoir notre rapport à",
    highlight: "l'énergie",
  },
  quote: "Je ne crois pas à la productivité qui épuise, mais à celle qui soutient.",
  paragraphs: [
    {
      beforeEmphasis: "Mon rapport à la santé, aux limites et au repos a profondément changé ma manière de travailler. J’ai compris que l’énergie n’est pas une ressource infinie, et qu’une bonne organisation devrait aider à respirer, pas à courir plus vite.",
    },
    {
      beforeEmphasis: "Je conçois des méthodes et des outils qui",
      emphasis: "respectent l’humain",
      afterEmphasis: "avant d’optimiser la machine. Mon but : aider chacun à avancer sur ce qui compte, avec plus de clarté, moins de pression, et sans s’épuiser en chemin.",
    },
  ],
  cta: {
    label: "Comprendre la productivité douce",
    href: "#",
  },
  visual: {
    src: "/images/about/jeremie-manifesto.webp",
    alt: "Jérémie Alcaraz tenant une tasse de café avec un cœur, dans une pause lumineuse et apaisée.",
    note: "L'humain d'abord",
  },
};

export const aboutIcebreakersSection = {
  eyebrow: "Faisons connaissance",
  title: {
    beforeHighlight: "Quelques",
    highlight: "fragments",
    afterHighlight: "très moi",
  },
  items: [
    {
      id: 1,
      text: "J’ai longtemps créé des dossiers, des sous-dossiers et des conventions parfaites… avant de tout ranger dans “Archive” ou “À trier”.",
      color: "bg-peach",
      icon: NotebookPen,
      span: "col-span-1 md:col-span-2",
    },
    {
      id: 2,
      text: "J’ai l’air calme, mais dans ma tête il y a parfois un petit comité de chats qui court à 200 km/h.",
      color: "bg-sage",
      icon: Anchor,
      span: "col-span-1",
    },
    {
      id: 3,
      text: "Je ne crois plus au système parfait. Je préfère les rituels vivants, ceux qu’on ajuste avec son énergie du moment.",
      color: "bg-lavender",
      icon: Coffee,
      span: "col-span-1",
    },
    {
      id: 4,
      text: "J’aime profondément les gens. J’aime aussi disparaître un peu, le temps de recharger mes batteries en silence.",
      color: "bg-cream border border-ink/10",
      icon: Smile,
      span: "col-span-1 md:col-span-2",
    },
    {
      id: 5,
      text: "Je voyage souvent : entre les idées, les outils, les villes, les musiques… et quelques mondes intérieurs difficiles à cartographier.",
      color: "bg-honey/40",
      icon: Map,
      span: "col-span-1 md:col-span-3",
    },
  ],
};

export const aboutLearnersSection = {
  learners: [
    { id: 1, name: "Ann Baudoin", initials: "AB", imageSrc: "/images/about/learners/ann-baudoin.webp", alt: "Portrait d’Ann Baudoin", bg: "bg-peach", delay: 0 },
    { id: 2, name: "Cécile Jorus", initials: "CJ", imageSrc: "/images/about/learners/cecile-jorus.webp", alt: "Portrait de Cécile Jorus", bg: "bg-sage", delay: 0.1 },
    { id: 3, name: "Delphine Deschamp", initials: "DD", imageSrc: "/images/about/learners/delphine-deschamp.webp", alt: "Portrait de Delphine Deschamp", bg: "bg-lavender", delay: 0.2 },
    { id: 4, name: "Joëlle Hoarau", initials: "JH", imageSrc: "/images/about/learners/joelle-hoarau.webp", alt: "Portrait de Joëlle Hoarau", bg: "bg-honey", delay: 0.3 },
    { id: 5, name: "Judith Azkienazy", initials: "JA", imageSrc: "/images/about/learners/judith-azkienazy.webp", alt: "Portrait de Judith Azkienazy", bg: "bg-peach", delay: 0.4 },
  ],
  extraCount: "+100",
  title: "Celles et ceux que j’accompagne",
  quote: {
    beforeFirstEmphasis: "Derrière chaque session, il y a des",
    firstEmphasis: "déclics",
    middle: "des cafés partagés, des bugs résolus ensemble, et parfois ces petites victoires discrètes qui",
    secondEmphasis: "changent beaucoup de choses",
  },
};

export const aboutContactCta = {
  eyebrow: "Et maintenant ?",
  title: "Envie d’y voir plus clair ?",
  description: "Si tu veux parler organisation, outils, énergie ou productivité douce, on peut prendre un moment ensemble et voir ce qui te ferait du bien.",
  cta: {
    label: "Réserver un échange",
    href: "https://cal.com/jeremiealcaraz/rdv-decouverte",
  },
};

export const aboutTimelineSection = {
  eyebrow: "Les jalons",
  title: "Mon petit parcours",
  items: [
    {
      year: "2023 à aujourd’hui",
      title: "Formateur & créateur indépendant",
      desc: "J’anime des formations, crée des outils et imagine des formats pour aider à mieux s’organiser, sans s’épuiser.",
    },
    {
      year: "Depuis 2024",
      title: "Ateliers en ligne & événements",
      desc: "J’organise des ateliers autour de Notion, de l’IA et de la productivité douce, pour apprendre ensemble dans un cadre clair et bienveillant.",
    },
    {
      year: "Avant ça",
      title: "Me chercher, longtemps",
      desc: "Voyages, reprises d’études, expériences diverses, petits boulots par-ci par-là… j’ai exploré beaucoup de chemins avant de comprendre ce qui me nourrissait vraiment.",
    },
    {
      year: "Le fil rouge",
      title: "Le besoin de clarté",
      desc: "Petit à petit, j’ai compris que mon envie profonde était d’aider les autres à remettre de l’ordre dans leurs idées, leurs outils et leur énergie.",
    },
  ],
  cta: "Voir mon CV",
};
