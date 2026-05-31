export const publicProfileComponentsRegistry = [
  {
    component: "PublicProfileView",
    role: "Rendu public allowlisté d'une fiche membre publiée sur /u/<profileName>.",
    source: "./PublicProfileView",
    type: "public-page",
  },

  {
    component: "SoftPublicProfileView",
    role: "Rendu public expérimental fidèle au design validé dans _inspirations/design-profil-doux pour /u/<profileName>, réutilisé en mode preview dans l’éditeur public.",
    source: "./SoftPublicProfileView",
    type: "public-page-visual-prototype",
  },
  {
    component: "PublicProfileState",
    role: "État accessible pour profil introuvable, privé ou erreur de chargement.",
    source: "./PublicProfileState",
    type: "public-page-state",
  },
  {
    component: "PublicProfileSettingsCard",
    role: "Éditeur public unifié en un seul grand cadre avec formulaire 1/3 et preview 2/3 fidèle au vrai rendu /u, preview responsive dans l’éditeur, champs renforcés en dark mode, autosave discret, actions simplifiées avec hiérarchie couleur explicite, bloc photo publique avatar-first avec import d’image, adresse publique secondaire et preview live opt-in.",
    source: "./PublicProfileSettingsCard",
    type: "profile-editor-card",
  },
  {
    component: "PublicProfileOptInToggle",
    role: "Toggle colocataire temporaire pour les opt-ins publics badges/événements, en attente d’un composant DS canonique.",
    source: "./PublicProfileOptInToggle",
    type: "profile-editor-control",
  },
  {
    component: "PublicProfileSettingsView",
    role: "Page privée dédiée à l’édition du profil public, séparée des paramètres compte.",
    source: "./PublicProfileSettingsView",
    type: "profile-editor-page",
  },
] as const
