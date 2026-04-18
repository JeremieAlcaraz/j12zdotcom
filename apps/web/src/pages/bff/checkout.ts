// =============================================================================
// POST /bff/checkout
// =============================================================================
// Reçoit un { slug } de produit, crée une session Stripe Checkout et renvoie l'URL.
//
// Deux modes de pricing :
// - price_id fixe  : si l'offre a un `stripePriceId` dans son frontmatter
//                    (ex: ticket-rose) — rapports Stripe propres, coupons possibles
// - price_data     : prix calculé à la volée depuis la DB (produits one-shot)
// =============================================================================

export const prerender = false

import type { APIRoute } from "astro"
import { getEntry } from "astro:content"
import { createClient, createRepositories } from "@jeremie/db"
import { stripe } from "@features/shop/lib/stripe"

export const POST: APIRoute = async ({ request }) => {
  const { slug } = await request.json()

  if (!slug) {
    return new Response(JSON.stringify({ error: "Missing product slug" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  const repos = await createRepositories()
  const product = await repos.products.getBySlug(slug)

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

  const origin = new URL(request.url).origin

  // Récupère stripePriceId depuis le frontmatter de la collection Astro si disponible
  const offer = await getEntry("offers", slug)
  const stripePriceIdTemplate = offer?.data.stripePriceId

  // Résout le price_id depuis les variables d'environnement si c'est un placeholder
  const stripePriceIdFromTemplate = stripePriceIdTemplate?.startsWith("STRIPE_")
    ? (import.meta.env[stripePriceIdTemplate] as string | undefined)
    : stripePriceIdTemplate

  // Priorité au price versionné actif côté DB (workflow #273)
  let stripePriceIdFromDb: string | undefined
  let activeOfferPriceVersion: number | undefined
  try {
    const db = await createClient()
    const [rows] = await db.query<Array<{ stripe_price_id?: string | null; version?: number }>>(
      `SELECT stripe_price_id, version FROM offer_price_version
       WHERE offer_slug = $slug AND is_active = true
       LIMIT 1`,
      { slug }
    )
    stripePriceIdFromDb = rows?.[0]?.stripe_price_id ?? undefined
    activeOfferPriceVersion = rows?.[0]?.version
  } catch (err) {
    console.warn("[checkout] failed to read active offer_price_version, fallback to template price", err)
  }

  const stripePriceId = stripePriceIdFromDb ?? stripePriceIdFromTemplate

  try {
    const session = await stripe.checkout.sessions.create({
      line_items: [
        stripePriceId
          // Mode price_id fixe — produit persisté sur Stripe (rapports propres, coupons possibles)
          ? { price: stripePriceId, quantity: 1 }
          // Mode price_data dynamique — prix calculé à la volée depuis la DB
          : {
              price_data: {
                currency: product.currency.toLowerCase(),
                product_data: {
                  name: product.name,
                  description: product.description ?? product.name,
                  ...(product.cover ? { images: [product.cover.startsWith('http') ? product.cover : `${origin}${product.cover}`] } : {}),
                },
                unit_amount: product.priceCents,
              },
              quantity: 1,
            },
      ],
      mode: "payment",
      success_url: `${origin}/shop/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/shop/cancel`,
      metadata: {
        productSlug: product.slug,
        productName: product.name,
        productImageUrl: product.cover ?? "",
        downloadUrl: product.ctaUrl ?? "",
        stripePriceId: stripePriceId ?? '',
        offerPriceVersion: activeOfferPriceVersion ? String(activeOfferPriceVersion) : '',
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
