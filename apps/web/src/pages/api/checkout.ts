// =============================================================================
// POST /api/checkout
// =============================================================================
// Reçoit un { slug } de produit, crée une session Stripe Checkout
// avec price_data dynamique (prix issu des collections Astro) et renvoie l'URL.
// =============================================================================

export const prerender = false

import type { APIRoute } from "astro"
import { getCollection } from "astro:content"
import { stripe } from "@features/shop/lib/stripe"
import { findPastelProductBySlug } from "@features/shop/model/pastel.mapper"

export const POST: APIRoute = async ({ request }) => {
  const { slug } = await request.json()

  if (!slug) {
    return new Response(JSON.stringify({ error: "Missing product slug" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const entries = await getCollection("shop")
  const product = findPastelProductBySlug(entries, slug)

  if (!product) {
    return new Response(JSON.stringify({ error: "Product not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    })
  }

  // Les services sans ctaUrl ne passent pas par Stripe
  if (product.type === "service") {
    return new Response(JSON.stringify({ error: "Services are not sold via Stripe checkout" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const CURRENCY_SYMBOLS: Record<string, string> = { "€": "eur", "$": "usd", "£": "gbp" }
  const currency = CURRENCY_SYMBOLS[product.currency] ?? product.currency.toLowerCase()

  const priceInCents = Math.round(product.priceValue * 100)
  const origin = new URL(request.url).origin

  try {
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency,
            product_data: {
              name: product.title,
              description: product.description,
              ...(product.cover ? { images: [product.cover.startsWith('http') ? product.cover : `${origin}${product.cover}`] } : {}),
            },
            unit_amount: priceInCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/shop/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/shop/cancel`,
      metadata: {
        productSlug: product.slug,
        productName: product.title,
        productImageUrl: product.cover ?? "",
        downloadUrl: product.ctaUrl ?? "",
      },
    })

    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  } catch (err: any) {
    console.error("[checkout] Stripe error:", err.message)
    return new Response(JSON.stringify({ error: err.message ?? "Stripe error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
