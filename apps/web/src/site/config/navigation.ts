/* -------------------------------------------------------------------
   Config navigation : logo & liens par défaut
   -------------------------------------------------------------------
   - On importe le type NavLink pour typer le tableau (auto-complétion)
   - On expose deux exports :
       1) defaultLogo   → chaîne (URL) utilisée si Navbar ne reçoit rien
       2) defaultLinks  → tableau de liens réutilisable
-------------------------------------------------------------------- */

import type { NavLink } from '@site/config/types'
import mainLogo from '@assets/logos/logo.svg'

/** Logo par défaut pour le thème clair */
export const defaultLogo: string = mainLogo.src

/** Variante utilisée automatiquement en mode sombre */
export const defaultLogoDark: string = mainLogo.src

/** Blog enabled flag — false en prod jusqu'au lancement */
// process.env fonctionne en server-side Astro (import.meta.env ne lit pas les vars custom sans PUBLIC_)
export const blogEnabled = process.env.BLOG_ENABLED !== 'false'

/** Liens par défaut – peuvent être overridés via la prop `links` */
export const defaultLinks: NavLink[] = [
  {
    href: blogEnabled ? '/blog' : '/blog/coming-soon',
    label: 'Blog',
    icon: 'book-open-text',
    tooltip: blogEnabled
      ? "Le petit blog - où l'on parle organisation & productivité douce 🌸"
      : 'Blog bientôt disponible 🌸',
    disabled: !blogEnabled,
  },
  {
    href: '/events',
    label: 'Événements',
    icon: 'calendar-heart',
    tooltip: 'Des moments pour se retrouver et grandir ensemble 🌱',
  },
  {
    href: '/shop',
    label: 'Boutique',
    icon: 'shopping-bag',
    tooltip: 'Tout ce que je propose, à parcourir à ton rythme 🌸',
  },
  {
    href: '/accompagnement',
    label: 'Accompagnement',
    icon: 'hand-heart',
    tooltip: 'Je te forme, ou je construis ton espace Notion avec toi 🫶',
  },
] satisfies NavLink[]

/** Liens du footer (À propos + Contact) */
export const footerLinks: NavLink[] = [
  {
    href: '/about',
    label: 'Qui suis-je ?',
    tooltip: 'Apprends à me connaître et découvre mon parcours 💜',
  },
  {
    href: '/now',
    label: 'Now',
    tooltip: "Ce qui m'occupe en ce moment 🌿",
  },
  {
    href: '/contact',
    label: 'Contact',
    tooltip: "Envie d'échanger ? Je serais ravi de te lire 💌",
  },
] satisfies NavLink[]

/** Liens légaux du footer (LCEN, RGPD) — visibles sur toutes les pages */
export const legalLinks: NavLink[] = [
  { href: '/mentions-legales', label: 'Mentions légales' },
  { href: '/confidentialite', label: 'Confidentialité' },
] satisfies NavLink[]
