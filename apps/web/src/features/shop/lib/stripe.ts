/**
 * Client Stripe — singleton initialisé une seule fois
 */

import Stripe from "stripe"

export const stripe = new Stripe(import.meta.env.STRIPE_SECRET_KEY, {
  apiVersion: "2026-01-28.clover",
})
