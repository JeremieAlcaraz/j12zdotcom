import { describe, expect, it } from "bun:test"
import { formatInvoiceNumber, InvoiceCustomerSchema, invoiceDay, invoiceTotal, invoiceVatNote, isSiret, makeInvoice } from "./index"

// Vendeur inventé : seule la clé de contrôle du SIRET est juste.
const seller = { name: "Vendeur Fictif EI", address: ["1 rue Inventée", "00000 Nulle-Part"], siret: "12345678900007", website: "exemple.fr", email: "a@exemple.fr" }
const input = {
  number: "WEB-2026-0001", issuedOn: "2026-12-26", purchasedOn: "2026-12-26", paidOn: "2026-12-26", paymentMethod: "Carte bancaire", currency: "eur",
  seller, customer: { name: "Camille Roux", address: "12 rue des Exemples", postalCode: "75000", city: "Paris", email: "camille@exemple.fr" },
  lines: [{ label: "A", quantity: 2, unitPriceCents: 1250 }, { label: "B", quantity: 1, unitPriceCents: 10 }],
}

describe("facture", () => {
  it("calcule le total et refuse un montant différent du paiement", () => {
    expect(makeInvoice({ ...input, paidCents: 2510 }).totalCents).toBe(2510)
    expect(() => makeInvoice({ ...input, paidCents: 2500 })).toThrow("paid amount")
    for (const lines of [[], [{ label: "A", quantity: 1.5, unitPriceCents: 100 }], [{ label: "A", quantity: 1, unitPriceCents: 9.99 }], [{ label: "A", quantity: 1, unitPriceCents: -1 }]]) {
      expect(() => invoiceTotal(lines)).toThrow()
    }
  })

  it("refuse un numéro sans vendeur complet, mais accepte un exemple", () => {
    for (const patch of [{ name: null }, { address: null }, { address: [] }, { siret: null }, { siret: "00000000000000" }, { siret: "12345678900008" }]) {
      const incomplete = { ...input, seller: { ...seller, ...patch }, paidCents: 2510 }
      expect(() => makeInvoice(incomplete)).toThrow("incomplete")
      expect(makeInvoice({ ...incomplete, number: null }).number).toBeNull()
    }
  })

  it("change la mention de TVA et l'année à minuit, heure de Paris", () => {
    expect(invoiceDay(new Date("2026-12-31T22:59:59Z"))).toBe("2026-12-31")
    expect(invoiceDay(new Date("2026-12-31T23:00:00Z"))).toBe("2027-01-01")
    expect(invoiceVatNote("2026-12-31")).toContain("293 B du CGI")
    expect(invoiceVatNote("2027-01-01")).toContain("L. 233-3 du CIBS")
    expect(formatInvoiceNumber(2027, 1)).toBe("WEB-2027-0001")
    expect(formatInvoiceNumber(2027, 12345)).toBe("WEB-2027-12345")
  })

  it("contrôle le SIRET", () => {
    expect(isSiret(seller.siret)).toBe(true)
    for (const wrong of [null, "", "123", "11111111111111", "1234567890000a"]) expect(isSiret(wrong)).toBe(false)
  })

  it("accepte une adresse française et refuse ce que la police ne sait pas écrire", () => {
    const customer = { name: " Zoé d’Œuvre ", address: "3 bis, allée des Chênes", postalCode: "34000", city: "Montpellier" }
    expect(InvoiceCustomerSchema.parse(customer).name).toBe("Zoé d’Œuvre")
    for (const patch of [{ name: "" }, { name: "山田" }, { city: "x".repeat(81) }, { address: "a\nb" }]) {
      expect(InvoiceCustomerSchema.safeParse({ ...customer, ...patch }).success).toBe(false)
    }
  })
})
