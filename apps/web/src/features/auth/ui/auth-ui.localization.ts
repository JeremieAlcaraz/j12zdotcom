import { authLocalization, type AuthLocalization } from '@daveyplate/better-auth-ui'

export const authViewLocalization: AuthLocalization = {
  ...authLocalization,

  SIGN_IN: 'Connexion 💗',
  SIGN_IN_DESCRIPTION: 'Entre ton email pour te reconnecter en douceur ✨',
  SIGN_IN_ACTION: 'Se connecter',

  SIGN_UP: 'Inscription ✨',
  SIGN_UP_DESCRIPTION: 'Crée ton compte et installe-toi tout en douceur 💖',
  SIGN_UP_ACTION: 'Créer mon compte',
  SIGN_UP_EMAIL: 'Compte créé avec douceur. Vérifie ta boîte mail 💌',

  EMAIL: 'Email',
  EMAIL_PLACEHOLDER: 'toi@example.com',
  EMAIL_REQUIRED: "L'email est requis",
  INVALID_EMAIL: 'Cet email semble invalide',
  EMAIL_NOT_VERIFIED: 'Ton email nest pas encore vérifié',

  NAME: 'Prénom',
  NAME_PLACEHOLDER: 'Ton joli prénom',

  PASSWORD: 'Mot de passe',
  PASSWORD_PLACEHOLDER: 'Ton mot de passe',
  PASSWORD_REQUIRED: 'Le mot de passe est requis',
  PASSWORD_TOO_SHORT: 'Le mot de passe est trop court',
  PASSWORD_TOO_LONG: 'Le mot de passe est trop long',
  INVALID_PASSWORD: 'Mot de passe invalide',

  FORGOT_PASSWORD: 'Mot de passe oublié',
  FORGOT_PASSWORD_LINK: 'Mot de passe oublié ?',
  FORGOT_PASSWORD_DESCRIPTION: 'On va taider a retrouver ton accès, tranquillement 🌸',
  FORGOT_PASSWORD_ACTION: 'Envoyer le lien',
  FORGOT_PASSWORD_EMAIL: 'Un email de récupération a été envoyé 💌',

  DONT_HAVE_AN_ACCOUNT: 'Pas encore de compte ?',
  ALREADY_HAVE_AN_ACCOUNT: 'Déjà un compte ?',
  OR_CONTINUE_WITH: 'Ou continuer avec',
  SIGN_IN_WITH: 'Continuer avec',

  REMEMBER_ME: 'Se souvenir de moi',
  CONTINUE: 'Continuer',

  MAGIC_LINK: 'Lien magique',
  MAGIC_LINK_DESCRIPTION: 'Connecte-toi sans mot de passe, tout en simplicité ✨',
  MAGIC_LINK_ACTION: 'Envoyer le lien magique',
  MAGIC_LINK_EMAIL: 'Lien magique envoyé 💌',
}
