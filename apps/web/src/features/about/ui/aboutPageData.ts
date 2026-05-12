import { Coffee, Anchor, NotebookPen, Map, Smile } from "lucide-react";

export const trustedBy = [
  "Centre de Formation A",
  "École Supérieure B",
  "Studio Créatif C",
  "Collectif D",
  "Entreprises sous NDA",
  "Organisme Partenaire",
  "Association E"
];

export const learners = [
  { id: 1, initials: "ML", bg: "bg-peach", delay: 0 },
  { id: 2, initials: "JD", bg: "bg-sage", delay: 0.1 },
  { id: 3, initials: "AK", bg: "bg-lavender", delay: 0.2 },
  { id: 4, initials: "PR", bg: "bg-honey", delay: 0.3 },
  { id: 5, initials: "SO", bg: "bg-peach", delay: 0.4 },
  { id: 6, initials: "EB", bg: "bg-sage", delay: 0.5 }
];

export const icebreakers = [
  {
    id: 1,
    text: "Je peux passer 2h à optimiser un système… puis tout noter sur un post-it.",
    color: "bg-peach",
    icon: NotebookPen,
    span: "col-span-1 md:col-span-2"
  },
  {
    id: 2,
    text: "J’aime les outils, mais seulement quand ils rendent la vie plus simple.",
    color: "bg-sage",
    icon: Anchor,
    span: "col-span-1"
  },
  {
    id: 3,
    text: "Je crois aux routines souples, pas aux injonctions.",
    color: "bg-lavender",
    icon: Coffee,
    span: "col-span-1"
  },
  {
    id: 4,
    text: "Mon cerveau adore les tableaux, mon corps préfère les siestes.",
    color: "bg-cream border border-ink/10",
    icon: Smile,
    span: "col-span-1 md:col-span-2"
  },
  {
    id: 5,
    text: "Je préfère une organisation imparfaite qui tient, à un système parfait abandonné.",
    color: "bg-honey/40",
    icon: Map,
    span: "col-span-1 md:col-span-3"
  }
];

export const timeline = [
  {
    year: "Aujourd'hui",
    title: "Formateur & Créateur Indépendant",
    desc: "Missions de formation, création d'outils et événements autour de l'organisation."
  },
  {
    year: "Depuis 3 ans",
    title: "Accompagnement & Pédagogie",
    desc: "Bâtiment de parcours pour des apprenants et accompagnement bienveillant."
  },
  {
    year: "En continu",
    title: "Missions confidentielles (NDA)",
    desc: "Collaboration avec des entreprises et centres de formation sur des besoins spécifiques."
  },
  {
    year: "Le point de départ",
    title: "Le besoin de clarté",
    desc: "Comprendre que la productivité devait se faire avec soi-même, et non contre soi."
  }
];
