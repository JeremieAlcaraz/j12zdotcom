export const publicProfileComponentsRegistry = [
  {
    component: "PublicProfileView",
    role: "Rendu public allowlisté d'une fiche membre publiée sur /u/<profileName>.",
    source: "./PublicProfileView",
    type: "public-page",
  },
  {
    component: "PublicProfileState",
    role: "État accessible pour profil introuvable, privé ou erreur de chargement.",
    source: "./PublicProfileState",
    type: "public-page-state",
  },
  {
    component: "PublicProfileSettingsCard",
    role: "Carte de paramètres permettant de créer, modifier, publier ou dépublier son profil public opt-in.",
    source: "./PublicProfileSettingsCard",
    type: "settings-card",
  },
] as const
