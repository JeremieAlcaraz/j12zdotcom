/**
 * Client Stripe — singleton initialisé une seule fois
 * Lit _TEST ou _LIVE selon l'env, avec fallback sur l'ancien nom.
 */

import Stripe from "stripe"
import { stripeModeOf } from "@jeremie/domain"

const secretKey =
  process.env.STRIPE_SECRET_KEY_TEST ?? process.env.STRIPE_SECRET_KEY_LIVE ?? process.env.STRIPE_SECRET_KEY ?? "missing"

export const stripeMode = stripeModeOf(secretKey)

export const stripe = new Stripe(secretKey, {
  apiVersion: "2026-01-28.clover",
})
