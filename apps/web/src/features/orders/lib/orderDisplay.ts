import type { PageTone } from '@shared/types/pageTone'
import type { MyOrder, MyOrderRefund } from '../api/myOrders'

type OrderDisplay = {
  name: string
  image: string
  tone: PageTone
  /** Seulement quand la destination existe pour cette commande. */
  next?: { label: string; href: string }
}

const COACHING_BOOKING_URL = 'https://cal.com/jeremiealcaraz/coaching-notion'

export function describeOrder({ productSlug, productName, paymentStatus }: MyOrder, refund?: MyOrderRefund): OrderDisplay {
  const isActive = paymentStatus === 'paid' && !refund?.isFull
  // « Coaching Notion · 1 session » vient du lien Stripe
  const name = productName?.replaceAll(' · ', ', ')

  if (productSlug === 'ticket-violet') {
    return {
      name: name ?? 'Ticket Violet',
      image: '/ticket-paid.svg',
      tone: 'lilac',
      next: isActive ? { label: 'Choisir mon atelier', href: '/events' } : undefined,
    }
  }
  if (name && /^coaching notion\b/i.test(name)) {
    return {
      name,
      image: '/covers/pages/cadenas-ouvert.svg',
      tone: 'pale',
      next: isActive ? { label: 'Choisir ma date', href: COACHING_BOOKING_URL } : undefined,
    }
  }
  if (name && /template/i.test(name)) return { name, image: '/covers/pages/replay-cerveau.svg', tone: 'sun' }
  return { name: name ?? 'Achat sur le site', image: '/covers/pages/sac-chat.svg', tone: 'pale' }
}

export function orderStatus({ paymentStatus }: MyOrder, refund?: MyOrderRefund): { label: string; isPaid: boolean } {
  if (paymentStatus === 'failed') return { label: 'Refusée', isPaid: false }
  if (paymentStatus === 'expired') return { label: 'Expirée', isPaid: false }
  if (refund) return { label: refund.isFull ? 'Remboursée' : 'Remboursée en partie', isPaid: false }
  return { label: 'Payée', isPaid: true }
}

export function formatAmount(cents: number, currency: string): string {
  const digits = cents % 100 === 0 ? 0 : 2
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(cents / 100)
}

export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)).replace(/^1 /, '1er ')

export const formatTime = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso)).replace(':', ' h ')
