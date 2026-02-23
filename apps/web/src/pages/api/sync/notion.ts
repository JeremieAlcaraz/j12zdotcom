import type { APIRoute } from "astro"
import { createHmac, timingSafeEqual } from "node:crypto"
import { createNotionClient, fetchNotionPage, mapNotionPageToProduct } from "@jeremie/notion"
import { createRepositories } from "@jeremie/db"

export const prerender = false

/**
 * POST /api/sync/notion
 *
 * Webhook Notion → SurrealDB.
 * Appelé automatiquement par Notion quand une page du catalogue est modifiée.
 *
 * Sécurité : vérifie le header X-Notion-Signature (HMAC-SHA256)
 * signé avec NOTION_WEBHOOK_SECRET (= verification_token reçu à l'inscription).
 *
 * Payload Notion (ne contient que des métadonnées, pas le contenu) :
 * {
 *   "type": "page.updated" | "page.created" | "page.deleted",
 *   "entity": { "id": "<page_id>", "type": "page" },
 *   "timestamp": "..."
 * }
 */
export const POST: APIRoute = async ({ request }) => {
  const rawBody = await request.text()

  // ── Vérification de la signature ──────────────────────────────────────────
  const secret = import.meta.env.NOTION_WEBHOOK_SECRET
  if (secret) {
    const signature = request.headers.get("x-notion-signature") ?? ""
    const expected  = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex")

    try {
      const sigBuf = Buffer.from(signature)
      const expBuf = Buffer.from(expected)
      if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
        return new Response(JSON.stringify({ error: "Invalid signature" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        })
      }
    } catch {
      return new Response(JSON.stringify({ error: "Signature verification failed" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    }
  }

  // ── Parse du payload ──────────────────────────────────────────────────────
  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  // Notion envoie d'abord une vérification de l'endpoint (challenge)
  // L'endpoint doit écho le token pour que Notion confirme automatiquement.
  if (payload.verification_token) {
    console.log(`[notion/webhook] Verification token: ${payload.verification_token}`)
    return new Response(JSON.stringify({ verification_token: payload.verification_token }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  }

  const eventType: string = payload.type ?? ""
  const pageId: string    = payload.entity?.id ?? ""

  if (!pageId) {
    return new Response(JSON.stringify({ error: "Missing entity.id" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  // ── Traitement de l'event ─────────────────────────────────────────────────
  try {
    const apiKey = import.meta.env.NOTION_API_KEY
    if (!apiKey) throw new Error("NOTION_API_KEY not configured")

    const notion = createNotionClient(apiKey)
    const repos  = await createRepositories()

    if (eventType === "page.deleted") {
      // On met juste en draft plutôt que supprimer — moins destructif
      const existing = await repos.products.getBySlug(pageId)
      if (existing) {
        await repos.products.update(existing.id, { draft: true })
        console.log(`[notion/webhook] Marked as draft: ${pageId}`)
      }
      return ok({ action: "draft", pageId })
    }

    // page.created | page.updated → fetch + upsert
    const page = await fetchNotionPage(notion, pageId)
    if (!page) {
      console.warn(`[notion/webhook] Page not found or not accessible: ${pageId}`)
      return ok({ action: "skipped", pageId, reason: "not found" })
    }

    const input = mapNotionPageToProduct(page)
    if (!input) {
      console.warn(`[notion/webhook] Could not map page: ${pageId}`)
      return ok({ action: "skipped", pageId, reason: "mapping failed" })
    }

    await repos.products.upsert(input)
    console.log(`[notion/webhook] Upserted: ${input.slug} (${eventType})`)

    return ok({ action: "upserted", slug: input.slug })
  } catch (err: any) {
    console.error("[notion/webhook] Error:", err.message)
    // Toujours 200 — Notion ne doit pas retenter indéfiniment
    return ok({ action: "error", message: err.message })
  }
}

function ok(data: Record<string, unknown>) {
  return new Response(JSON.stringify({ ok: true, ...data }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  })
}
