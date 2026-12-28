export const publicProfileComponentsRegistry = [
  {
    component: "PublicProfileView",
    role: "Rendu public allowlisté d'une fiche membre publiée sur /u/<profileName>.",
    source: "./PublicProfileView",
    type: "public-page",
  },

  {
    component: "SoftPublicProfileView",
    role: "Page publique /u/<profileName> : photo, phrase, liens, bio, badges et ateliers. Un champ vide n’affiche rien.",
    source: "./SoftPublicProfileView",
    type: "public-page-visual-prototype",
  },
  {
    component: "SoftProfileBadges",
    role: "Badges publics du membre, absents si la liste est vide.",
    source: "./SoftProfileBadges",
    type: "public-page-visual-section",
  },
  {
    component: "SoftProfileEvents",
    role: "Ateliers à venir et déjà suivis, absents si la liste est vide.",
    source: "./SoftProfileEvents",
    type: "public-page-visual-section",
  },
  {
    component: "PublicProfileSettingsCard",
    role: "Éditeur de la page publique : formulaire, aperçu en direct, enregistrement automatique et mise en ligne.",
    source: "./PublicProfileSettingsCard",
    type: "profile-editor-card",
  },
  {
    component: "PublicProfilePreview",
    role: "Aperçu de la page publique dans l’éditeur. Badges et ateliers viennent de la page en ligne.",
    source: "./PublicProfilePreview",
    type: "profile-editor-control",
  },
  {
    component: "PublicProfileOptInToggle",
    role: "Interrupteur pour montrer ses badges ou ses ateliers.",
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
