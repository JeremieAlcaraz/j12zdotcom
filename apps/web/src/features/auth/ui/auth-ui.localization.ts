import { authLocalization, type AuthLocalization } from '@daveyplate/better-auth-ui'

import { authErrorMessages } from './auth-ui.errors'

export const authViewLocalization: AuthLocalization = {
  ...authLocalization,
  ...authErrorMessages,

  SIGN_IN: "Connexion 💗",
  SIGN_IN_DESCRIPTION: "Entre ton email, on s'occupe du reste avec douceur ✨",
  SIGN_IN_ACTION: "Se connecter",
  SIGN_OUT: "Se déconnecter",

  SIGN_UP: "Inscription ✨",
  SIGN_UP_DESCRIPTION: "Crée ton compte, on t'accueille avec douceur 💖",
  SIGN_UP_ACTION: "Créer mon compte",
  SIGN_UP_EMAIL: "Ton compte est presque prêt. Vérifie ta boîte mail 💌",

  EMAIL: "Email",
  EMAIL_PLACEHOLDER: "toi@exemple.com",
  EMAIL_REQUIRED: "L'email est requis",
  INVALID_EMAIL: "Cet email semble invalide",
  EMAIL_NOT_VERIFIED: "Ton email n'est pas encore vérifié",
  EMAIL_DESCRIPTION: "Voici l'adresse utilisée pour te connecter.",
  EMAIL_INSTRUCTIONS: "Prends ton temps, on demandera une confirmation avant validation.",
  EMAIL_IS_THE_SAME: "C'est déjà ton adresse actuelle.",
  EMAIL_VERIFY_CHANGE: "Parfait, on t'a envoyé un email de confirmation 💌",
  VERIFY_YOUR_EMAIL: "Vérifie ton email",
  VERIFY_YOUR_EMAIL_DESCRIPTION:
    "On attend juste ta confirmation pour finaliser ce changement.",
  RESEND_VERIFICATION_EMAIL: "Renvoyer l'email de confirmation",

  NAME: "Nom",
  NAME_PLACEHOLDER: "Le nom que tu veux afficher",
  NAME_DESCRIPTION: "Choisis le nom qui te ressemble.",
  NAME_INSTRUCTIONS: "Max 32 caractères pour un affichage clair.",

  PASSWORD: "Mot de passe",
  PASSWORD_PLACEHOLDER: "Ton mot de passe",
  PASSWORD_REQUIRED: "Le mot de passe est requis",
  PASSWORD_TOO_SHORT: "Le mot de passe est trop court",
  PASSWORD_TOO_LONG: "Le mot de passe est trop long",
  INVALID_PASSWORD: "Mot de passe invalide",
  CURRENT_PASSWORD: "Mot de passe actuel",
  CURRENT_PASSWORD_PLACEHOLDER: "Ton mot de passe actuel",
  NEW_PASSWORD: "Nouveau mot de passe",
  NEW_PASSWORD_PLACEHOLDER: "Ton nouveau mot de passe",
  NEW_PASSWORD_REQUIRED: "Le nouveau mot de passe est requis",
  CONFIRM_PASSWORD: "Confirmer le mot de passe",
  CONFIRM_PASSWORD_PLACEHOLDER: "Confirme ton mot de passe",
  CONFIRM_PASSWORD_REQUIRED: "Merci de confirmer ton mot de passe",
  PASSWORDS_DO_NOT_MATCH: "Les deux mots de passe ne correspondent pas",
  CHANGE_PASSWORD: "Changer le mot de passe",
  CHANGE_PASSWORD_DESCRIPTION: "Entre ton mot de passe actuel puis choisis-en un nouveau.",
  CHANGE_PASSWORD_INSTRUCTIONS: "Minimum 8 caractères. Tu mérites un mot de passe solide.",
  CHANGE_PASSWORD_SUCCESS: "C'est fait, ton mot de passe a bien été mis à jour 💖",
  SET_PASSWORD: "Ajouter une connexion par mot de passe",
  SET_PASSWORD_DESCRIPTION:
    "Optionnel : tu es déjà connecté. Ajoute un mot de passe seulement si tu veux aussi te connecter avec ton email.",

  FORGOT_PASSWORD: "Mot de passe oublié",
  FORGOT_PASSWORD_LINK: "Mot de passe oublié ?",
  FORGOT_PASSWORD_DESCRIPTION: "Pas de panique, on t'aide à retrouver ton accès 🌸",
  FORGOT_PASSWORD_ACTION: "Envoyer le lien",
  FORGOT_PASSWORD_EMAIL: "Email envoyé 💌 Vérifie ta boîte pour continuer.",

  DONT_HAVE_AN_ACCOUNT: "Pas encore de compte ?",
  ALREADY_HAVE_AN_ACCOUNT: "Déjà un compte ?",
  OR_CONTINUE_WITH: "Ou continuer avec",
  SIGN_IN_WITH: "Continuer avec",

  REMEMBER_ME: "Se souvenir de moi",
  CONTINUE: "Continuer",
  SAVE: "Enregistrer",
  CANCEL: "Annuler",
  UPDATED_SUCCESSFULLY: "a bien été mis à jour",
  IS_REQUIRED: "est requis",
  IS_INVALID: "est invalide",
  IS_THE_SAME: "est identique",

  MAGIC_LINK: "Lien magique",
  MAGIC_LINK_DESCRIPTION: "Connecte-toi sans mot de passe, simplement ✨",
  MAGIC_LINK_ACTION: "Envoyer le lien magique",
  MAGIC_LINK_EMAIL: "Lien magique envoyé 💌",

  AVATAR: "Avatar",
  AVATAR_DESCRIPTION: "Ajoute une photo qui te ressemble.",
  AVATAR_INSTRUCTIONS: "Optionnel, mais ça rend ton espace plus personnel ✨",
  UPLOAD_AVATAR: "Importer une photo",
  DELETE_AVATAR: "Supprimer la photo",

  PROVIDERS: "Comptes connectés",
  PROVIDERS_DESCRIPTION: "Lie ton compte à tes services préférés en un clic.",
  LINK: "Lier",
  UNLINK: "Retirer le lien",

  SESSIONS: "Sessions",
  SESSIONS_DESCRIPTION:
    "Gère les appareils connectés à ton compte et retire ceux que tu ne reconnais pas.",
  CURRENT_SESSION: "Cette session",
  REVOKE: "Révoquer",
  APP: "Application",
  UNKNOWN: "Inconnu",

  DELETE_ACCOUNT: "Supprimer le compte",
  DELETE_ACCOUNT_DESCRIPTION:
    "Supprime définitivement ton compte et son contenu. Cette action est irréversible.",
  DELETE_ACCOUNT_INSTRUCTIONS:
    "Si c'est bien ce que tu veux, on te demandera une dernière confirmation.",
  DELETE_ACCOUNT_VERIFY: "On t'a envoyé un email pour confirmer la suppression de ton compte.",
  DELETE_ACCOUNT_SUCCESS: "Ton compte a été supprimé.",
  SESSION_NOT_FRESH:
    "Pour te protéger, reconnecte-toi avant de continuer cette action sensible.",
}

/** Pages Connexion et Inscription : textes courts, le ton est donné par le dessin d'à côté. */
export const authPageLocalization: AuthLocalization = {
  ...authViewLocalization,
  SIGN_IN: 'Me connecter',
  SIGN_IN_ACTION: 'Me connecter',
  SIGN_UP: 'Créer mon compte',
  OR_CONTINUE_WITH: 'ou',
}

/** Lignes « Connexion et sécurité » de Mon compte. */
export const accountSecurityLocalization: AuthLocalization = {
  ...authViewLocalization,
  NEW_PASSWORD_PLACEHOLDER: '8 caractères minimum',
  CHANGE_PASSWORD_INSTRUCTIONS: 'Tes autres appareils seront déconnectés.',
  CHANGE_PASSWORD_SUCCESS: 'C’est fait, ton mot de passe est changé.',
  SET_PASSWORD: 'Recevoir le lien',
  FORGOT_PASSWORD_EMAIL: 'Email envoyé. Regarde ta boîte mail pour continuer.',
  LINK: 'Relier Google',
  UNLINK: 'Délier',
  CURRENT_SESSION: 'Cet appareil',
  REVOKE: 'Déconnecter',
  SIGN_OUT: 'Me déconnecter',
  UNKNOWN: 'Appareil inconnu',
  DELETE_ACCOUNT: 'Supprimer mon compte',
  DELETE_ACCOUNT_INSTRUCTIONS: 'Je t’envoie un mail pour confirmer. Rien n’est effacé avant.',
  DELETE_ACCOUNT_VERIFY: 'Regarde tes mails : le lien pour confirmer marche pendant 1 heure.',
  SESSION_NOT_FRESH: 'Pour te protéger, reconnecte-toi avant de supprimer ton compte.',
}
