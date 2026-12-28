import type { z } from "zod"
import { InvoiceCustomerSchema } from "../invoice"

/** Adresse de facturation gardée dans le compte, jamais sur la page publique. Mêmes règles que sur la facture. */
export const BillingAddressSchema = InvoiceCustomerSchema
export type BillingAddress = z.infer<typeof BillingAddressSchema>

/** Stripe sépare ses clients de test et ses vrais clients : un identifiant ne sert que dans son mode. */
export type StripeMode = "test" | "live"
export const stripeModeOf = (secretKey: string): StripeMode => (/^[a-z]+_live_/.test(secretKey) ? "live" : "test")

export type BillingProfile = {
  address: BillingAddress | null
  stripeCustomers: Partial<Record<StripeMode, string>>
}

export type BillingProfileRepository = {
  /** Vide pour un membre qui n'a encore rien acheté. Null tant que la migration n'est pas passée : rien n'est alors gardé. */
  get(userId: string): Promise<BillingProfile | null>
  /** `onlyIfMissing` : une adresse déjà connue, peut-être corrigée par le membre, n'est pas remplacée. */
  saveAddress(userId: string, address: BillingAddress, options?: { onlyIfMissing?: boolean }): Promise<void>
  saveStripeCustomer(userId: string, mode: StripeMode, customerId: string): Promise<void>
}

type PaidDetails = {
  name?: string | null
  address?: { line1?: string | null; line2?: string | null; postal_code?: string | null; city?: string | null; country?: string | null } | null
}

/** L'adresse donnée pendant le paiement, ou null si elle est incomplète (Stripe ne rend parfois que le pays). */
export function billingAddressFromPayment(details: PaidDetails | null | undefined): BillingAddress | null {
  const { line1, line2, postal_code: postalCode, city, country } = details?.address ?? {}
  if (!line1?.trim() || !city?.trim()) return null
  const countryName = country && country !== "FR" ? new Intl.DisplayNames("fr", { type: "region" }).of(country) : undefined
  const parsed = BillingAddressSchema.safeParse({
    name: details?.name ?? "",
    address: [line1, line2].filter(part => part?.trim()).join(", "),
    postalCode: postalCode ?? "",
    city: [city, countryName].filter(Boolean).join(", "),
  })
  return parsed.success ? parsed.data : null
}
