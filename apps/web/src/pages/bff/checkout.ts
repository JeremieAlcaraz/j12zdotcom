// =============================================================================
// POST /bff/checkout
// =============================================================================
// Reçoit un { slug } de produit, crée une session Stripe Checkout et renvoie l'URL.
//
// Deux modes de pricing :
// - price_id DB    : version active offer_price_version.stripe_price_id (source canonique)
// - price_data     : fallback dynamique si aucune version Stripe active en DB
//
// Une session de coaching est le seul service vendu ici, toujours en price_data et à son prix affiché.
//
// Compte obligatoire pour toutes les offres (401 sinon), transmis au webhook dans metadata.buyerUserId.
// Chaque compte a son client Stripe : l'adresse n'est demandée qu'au premier achat (voir checkoutCustomer.ts).
// =============================================================================

export const prerender = false

import type { APIRoute } from "astro"
import { getEntry } from "astro:content"
import { createClient, createRepositories } from "@jeremie/db"
import { openCustomerCheckout, type CheckoutBuyer } from "@features/shop/lib/checkoutCustomer"
import { COACHING_SESSION, isPurchasableOnline } from "@features/shop/model/price"
import { getSignedInBuyer } from "@features/shop/lib/checkoutBuyer"

export const POST: APIRoute = async ({ request }) => {
  try {
    const { slug } = await request.json()

    if (!slug) {
      return new Response(JSON.stringify({ error: "Missing product slug" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Le read model DB ne distingue pas les services : le contenu fait foi.
    // Une offre de service ou sur devis ne doit jamais ouvrir de session Stripe, sauf une session de coaching.
    const isCoachingSession = slug === COACHING_SESSION.slug
    const entry = await getEntry("offers", slug)
    if (entry && !isCoachingSession && !isPurchasableOnline(entry.data)) {
      return new Response(JSON.stringify({ error: "This offer is not sold via Stripe checkout" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    let product: any
    let repos: Awaited<ReturnType<typeof createRepositories>>
    try {
      repos = await createRepositories()
      product = await repos.offers.getBySlug(slug)
    } catch (err) {
      console.error('[checkout] offer lookup failed:', err)
      return new Response(JSON.stringify({ error: 'Le catalogue est indisponible pour le moment. Réessaie dans un instant.' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    if (!product) {
      return new Response(JSON.stringify({ error: "Product not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Les services sans ctaUrl ne passent pas par Stripe
    if (product.type === "service" && !isCoachingSession) {
      return new Response(JSON.stringify({ error: "Services are not sold via Stripe checkout" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    if (isCoachingSession && (product.priceCents !== COACHING_SESSION.priceCents || product.currency.toLowerCase() !== 'eur')) {
      console.error('[checkout] coaching session price mismatch:', product.priceCents, product.currency)
      return new Response(JSON.stringify({ error: 'Le paiement de cette session est indisponible pour le moment. Écris-moi et je m’en occupe.' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    const productName = isCoachingSession ? COACHING_SESSION.name : product.name

    let buyer: CheckoutBuyer | null
    try {
      buyer = await getSignedInBuyer(request)
    } catch (err) {
      console.error('[checkout] session lookup failed:', err)
      return new Response(JSON.stringify({ error: 'Impossible de vérifier ta connexion pour le moment. Réessaie dans un instant.' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    if (!buyer) {
      return new Response(JSON.stringify({ error: 'Connecte-toi pour retrouver ton achat dans ton compte.' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const origin = new URL(request.url).origin

    // Source canonique: price versionné actif côté DB (workflow #273)
    let stripePriceIdFromDb: string | undefined
    let activeOfferPriceVersion: number | undefined
    try {
      const db = await createClient()
      const [rows] = await db.query<[{ stripe_price_id?: string | null; version?: number }[]]>(
        `SELECT stripe_price_id, version FROM offer_price_version
         WHERE offer_slug = $slug AND is_active = true
         LIMIT 1`,
        { slug }
      )
      stripePriceIdFromDb = rows?.[0]?.stripe_price_id ?? undefined
      activeOfferPriceVersion = rows?.[0]?.version
    } catch (err) {
      console.warn("[checkout] failed to read active offer_price_version, fallback to dynamic price_data", err)
    }

    // Le prix versionné du coaching peut dater d'une ancienne formule : il ne sert pas à la session.
    const stripePriceId = isCoachingSession ? undefined : stripePriceIdFromDb
    if (isCoachingSession) activeOfferPriceVersion = undefined

    try {
      const session = await openCustomerCheckout(repos.billingProfiles, buyer, {
        line_items: [
          stripePriceId
            // Mode price_id fixe — produit persisté sur Stripe (rapports propres, coupons possibles)
            ? { price: stripePriceId, quantity: 1 }
            // Mode price_data dynamique — prix calculé à la volée depuis la DB
            : {
                price_data: {
                  currency: product.currency.toLowerCase(),
                  product_data: {
                    name: productName,
                    description: product.description ?? product.name,
                    ...(product.cover ? { images: [product.cover.startsWith('http') ? product.cover : `${origin}${product.cover}`] } : {}),
                  },
                  unit_amount: product.priceCents,
                },
                quantity: 1,
              },
        ],
        mode: "payment",
        success_url: `${origin}/shop/success?session_id={CHECKOUT_SESSION_ID}&offre=${encodeURIComponent(product.slug)}`,
        cancel_url: `${origin}/shop/cancel?offre=${encodeURIComponent(product.slug)}`,
        metadata: {
          productSlug: product.slug,
          productName,
          productImageUrl: product.cover ?? "",
          downloadUrl: isCoachingSession ? "" : product.ctaUrl ?? "",
          offerType: product.offerType ?? '',
          stripePriceId: stripePriceId ?? '',
          offerPriceVersion: activeOfferPriceVersion ? String(activeOfferPriceVersion) : '',
          buyerUserId: buyer.id,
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
  } catch (err) {
    console.error('[checkout] unexpected error:', err)
    return new Response(JSON.stringify({ error: 'Checkout indisponible pour le moment.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
