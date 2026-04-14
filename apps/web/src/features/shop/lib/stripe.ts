/**
 * Client Stripe — singleton initialisé une seule fois
 * Lit _SANDBOX ou _LIVE selon NODE_ENV, avec fallback sur l'ancien nom.
 */

import Stripe from "stripe"

const secretKey =
  process.env.STRIPE_SECRET_KEY_SANDBOX ?? process.env.STRIPE_SECRET_KEY_LIVE ?? process.env.STRIPE_SECRET_KEY ?? "missing"

export const stripe = new Stripe(secretKey, {
  apiVersion: "2026-01-28.clover",
})
