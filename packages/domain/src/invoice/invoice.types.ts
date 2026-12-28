/** Une facture, sans rien de son dessin : ces données pourront aussi partir vers un service de facturation électronique. */
export type InvoiceData = {
  /** Null pour un exemple : seule une vraie facture prend un numéro. */
  number: string | null
  /** Jours au format AAAA-MM-JJ, heure de Paris. */
  issuedOn: string
  purchasedOn: string
  paidOn: string
  paymentMethod: string
  currency: string
  seller: InvoiceSeller
  customer: InvoiceCustomer
  lines: InvoiceLine[]
  totalCents: number
  vatNote: string
}

/** Une information absente s'affiche « à compléter », et empêche de créer une vraie facture. */
export type InvoiceSeller = {
  name: string | null
  address: string[] | null
  siret: string | null
  website: string
  email: string
}

export type InvoiceCustomer = { name: string; address: string; postalCode: string; city: string; email: string }

export type InvoiceLine = { label: string; detail?: string; quantity: number; unitPriceCents: number }

export type InvoiceRepository = {
  getBySessionId(stripeSessionId: string): Promise<InvoiceData | null>
  /**
   * Crée la facture de cette commande, ou rend celle qui existe déjà. Le numéro et la facture sont enregistrés ensemble.
   * `build` reçoit le numéro attribué pour l'année demandée.
   */
  createOnce(stripeSessionId: string, year: number, build: (number: string) => InvoiceData): Promise<InvoiceData>
}
