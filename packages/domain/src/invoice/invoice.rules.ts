import { z } from "zod"
import type { InvoiceData, InvoiceLine, InvoiceSeller } from "./invoice.types"

/** Les polices de la facture ne dessinent que ces lettres. Une facture ne se corrige pas : mieux vaut refuser avant. */
const PRINTABLE = /^[\u0020-\u007e\u00a0-\u00ffŒœŸ‘’“”–—…€]+$/

const line = (max: number) => z.string().trim().min(1).max(max).regex(PRINTABLE)

/** Ce que l'acheteur écrit avant de créer sa facture. */
export const InvoiceCustomerSchema = z.object({
  name: line(100),
  address: line(160),
  postalCode: line(12),
  city: line(80),
})

export const invoiceDay = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(date)

export const formatInvoiceNumber = (year: number, sequence: number) => `WEB-${year}-${String(sequence).padStart(4, "0")}`

/** Le code des impositions sur les biens et services remplace l'article 293 B le 1er janvier 2027. */
export const invoiceVatNote = (issuedOn: string) =>
  issuedOn < "2027-01-01" ? "TVA non applicable, art. 293 B du CGI" : "TVA non applicable, art. L. 233-3 du CIBS"

export const invoiceLineTotal = ({ quantity, unitPriceCents }: InvoiceLine) => quantity * unitPriceCents

export function invoiceTotal(lines: InvoiceLine[]): number {
  if (!lines.length) throw new Error("Invoice needs at least one line")
  for (const { quantity, unitPriceCents } of lines) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || !Number.isSafeInteger(unitPriceCents) || unitPriceCents < 0) {
      throw new Error("Invoice line needs a whole quantity and a price in cents")
    }
  }
  return lines.reduce((total, invoiceLine) => total + invoiceLineTotal(invoiceLine), 0)
}

/** SIRET : 14 chiffres et une clé de contrôle. Une suite d'un seul chiffre est un faux. */
export function isSiret(value: string | null): value is string {
  if (!value || !/^\d{14}$/.test(value) || /^(\d)\1+$/.test(value)) return false
  const sum = [...value].reverse().reduce((total, digit, index) => {
    const weighted = Number(digit) * (index % 2 ? 2 : 1)
    return total + (weighted > 9 ? weighted - 9 : weighted)
  }, 0)
  return sum % 10 === 0
}

export const isCompleteSeller = ({ name, address, siret }: InvoiceSeller) =>
  Boolean(name && PRINTABLE.test(name) && address?.length && address.every(part => PRINTABLE.test(part)) && isSiret(siret))

type InvoiceInput = Omit<InvoiceData, "totalCents" | "vatNote"> & { paidCents: number }

/** Remplit une facture. Le total vient des lignes et doit être égal au montant payé. */
export function makeInvoice({ paidCents, ...input }: InvoiceInput): InvoiceData {
  const totalCents = invoiceTotal(input.lines)
  if (totalCents !== paidCents) throw new Error("Invoice total does not match the paid amount")
  if (input.number && !isCompleteSeller(input.seller)) throw new Error("Invoice seller is incomplete")
  return { ...input, totalCents, vatNote: invoiceVatNote(input.issuedOn) }
}
