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
    role: "Carte d’édition en deux colonnes desktop avec formulaire, adresse publique générée et preview live du profil public opt-in.",
    source: "./PublicProfileSettingsCard",
    type: "profile-editor-card",
  },
  {
    component: "PublicProfileSettingsView",
    role: "Page privée dédiée à l’édition du profil public, séparée des paramètres compte.",
    source: "./PublicProfileSettingsView",
    type: "profile-editor-page",
  },
] as const
