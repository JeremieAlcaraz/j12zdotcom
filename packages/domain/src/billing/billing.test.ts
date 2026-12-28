import { describe, expect, it } from "bun:test"
import { billingAddressFromPayment, stripeModeOf } from "./index"

const address = { line1: "12 rue des Exemples", line2: null, postal_code: "75000", city: "Paris", country: "FR" }

describe("adresse de facturation", () => {
  it("reprend une adresse complète, avec son complément et son pays hors de France", () => {
    expect(billingAddressFromPayment({ name: "Camille Roux", address })).toEqual({ name: "Camille Roux", address: "12 rue des Exemples", postalCode: "75000", city: "Paris" })
    expect(billingAddressFromPayment({ name: "Camille Roux", address: { ...address, line2: "Bât. B", city: "Bruxelles", postal_code: "1000", country: "BE" } }))
      .toEqual({ name: "Camille Roux", address: "12 rue des Exemples, Bât. B", postalCode: "1000", city: "Bruxelles, Belgique" })
  })

  it("refuse une adresse incomplète", () => {
    for (const details of [null, {}, { name: "Camille", address: null }, { name: "Camille", address: { country: "FR" } }, { name: null, address }, { name: "Camille", address: { ...address, postal_code: null } }]) {
      expect(billingAddressFromPayment(details)).toBeNull()
    }
  })

  it("reconnaît le mode d'une clé Stripe", () => {
    expect(["sk_test_x", "rk_live_x", "sk_live_x", "missing", ""].map(stripeModeOf)).toEqual(["test", "live", "live", "test", "test"])
  })
})
