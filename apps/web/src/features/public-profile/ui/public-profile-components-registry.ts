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
] as const
