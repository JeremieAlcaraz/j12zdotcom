// =============================================================================
// POST /api/webhook
// =============================================================================
// Reçoit les événements Stripe, vérifie leur authenticité via la signature,
// persiste la commande dans SurrealDB (idempotent), envoie l'email de confirmation.
//
// Setup dev :
//   stripe listen --forward-to localhost:4321/api/webhook
//   → copier le whsec_... dans secrets/dev.enc.env : STRIPE_WEBHOOK_SECRET=whsec_...
// =============================================================================

export const prerender = false

import type { APIRoute } from "astro"
import type Stripe from "stripe"
import { createElement } from "react"
import { stripe } from "@features/shop/lib/stripe"
import { createRepositories } from "@jeremie/db"
import { makeOrderService } from "@jeremie/domain"
import { getEmailProvider, renderEmail } from "@features/mailing"
import { OrderConfirmation, orderConfirmationSubject } from "@features/mailing/templates/OrderConfirmation"

export const POST: APIRoute = async ({ request }) => {
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 })
  }

  let event: Stripe.Event

  try {
    const body = await request.text()
    event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      import.meta.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (err: any) {
    console.error("[webhook] Signature verification failed:", err.message)
    return new Response(`Webhook error: ${err.message}`, { status: 400 })
  }

  switch (event.type) {

    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session

      // Persister la commande (idempotent — si session déjà traitée, retourne l'existante)
      const repos = await createRepositories()
      const orderService = makeOrderService({ orders: repos.orders })

      const { order, created } = await orderService.create({
        stripeSessionId: session.id,
        customerEmail: session.customer_details?.email ?? "",
        amountCents: session.amount_total ?? 0,
        currency: session.currency ?? "eur",
        paymentStatus: "paid",
        productSlug: session.metadata?.productSlug,
      })

      if (!created) {
        console.log("[webhook] ⚠️  Duplicate event, skipping:", session.id)
        break
      }

      console.log("[webhook] ✅ Payment confirmed & order saved!")
      console.log("  Session ID :", order.stripeSessionId)
      console.log("  Customer   :", order.customerEmail)
      console.log("  Amount     :", `${order.amountCents / 100} ${order.currency.toUpperCase()}`)

      // Envoyer l'email de confirmation (non-bloquant)
      if (order.customerEmail) {
        try {
          const productName = session.metadata?.productName ?? "votre commande"
          const productImageUrl = session.metadata?.productImageUrl || undefined
          const downloadUrl = session.metadata?.downloadUrl || undefined

          const { html, text } = await renderEmail(
            createElement(OrderConfirmation, {
              customerEmail: order.customerEmail,
              productName,
              amountTotal: order.amountCents,
              currency: order.currency,
              stripeSessionId: order.stripeSessionId,
              productImageUrl,
              downloadUrl,
            })
          )

          const emailProvider = await getEmailProvider()
          await emailProvider.send({
            to: order.customerEmail,
            subject: orderConfirmationSubject(productName),
            html,
            text,
          })
        } catch (err: any) {
          // L'email ne doit jamais faire échouer le webhook
          console.error("[webhook] ⚠️  Email sending failed (non-blocking):", err.message)
        }
      }
      break
    }

    case "checkout.session.expired": {
      const session = event.data.object as Stripe.Checkout.Session
      console.log("[webhook] ⏱  Session expired:", session.id)
      break
    }

    default:
      console.log("[webhook] Unhandled event type:", event.type)
  }

  // Stripe attend un 200 — sans ça il retry pendant plusieurs heures
  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}
