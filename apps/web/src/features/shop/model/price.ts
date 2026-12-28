import type { PriceType } from '../../../content/model'

const formatAmount = (value: number): string => {
  const [integer, decimals] = (Number.isInteger(value) ? String(value) : value.toFixed(2)).split('.')
  const grouped = integer!.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
  return decimals ? `${grouped},${decimals}` : grouped
}

export const formatOfferPrice = (
  value: number,
  currency: string,
  priceType?: PriceType,
  fromLabel = 'À partir de'
): string => {
  if (priceType === 'quote') return 'Sur devis'
  if (value === 0) return 'Gratuit'
  const amount = `${formatAmount(value)}\u00a0${currency}`
  return priceType === 'from' ? `${fromLabel} ${amount}` : amount
}

/**
 * Seul service payé sur le site : une session, au prix affiché sur sa page. Le checkout refuse tout autre montant.
 * Le webhook reconnaît le coaching à ce nom, que montrent aussi le mail et « Mes commandes ».
 */
export const COACHING_SESSION = { slug: 'coaching-notion', name: 'Coaching Notion · 1 session', priceCents: 100_00 }

/** Seuls les produits à prix public passent par le checkout Stripe du site. */
export const isPurchasableOnline = (offer: { type: 'product' | 'service'; priceType?: PriceType }): boolean =>
  offer.type === 'product' && offer.priceType !== 'quote'
