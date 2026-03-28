// =============================================================================
// POST /api/events/[slug]/join
// =============================================================================
// Inscrit l'utilisateur authentifié à l'événement identifié par [slug].
//
// Réponses :
//   201 — Inscription créée
//   401 — Non authentifié
//   409 — Déjà inscrit
//   500 — Erreur serveur
// =============================================================================

export const prerender = false

import type { APIRoute } from "astro"
import { auth } from "@jeremie/auth"
import { createRepositories } from "@jeremie/db"

export const POST: APIRoute = async ({ params, request }) => {
  const slug = params.slug

  if (!slug) {
    return new Response(JSON.stringify({ error: "Missing event slug" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  // Vérification session
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    })
  }

  const userId = session.user.id

  try {
    const repos = await createRepositories()
    const registration = await repos.eventRegistrations.register({
      userId,
      eventSlug: slug,
    })

    return new Response(JSON.stringify(registration), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    })
  } catch (err: any) {
    // Index unique user_id + event_slug → déjà inscrit
    if (err?.message?.includes("already exists") || err?.message?.includes("unique")) {
      return new Response(JSON.stringify({ error: "Already registered" }), {
        status: 409,
        headers: { "Content-Type": "application/json" },
      })
    }

    console.error("[join] Error:", err.message)
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
