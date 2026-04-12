import { createAuthClient } from "better-auth/react";

/**
 * Better Auth client for browser-side authentication flows.
 *
 * IMPORTANT: baseURL must match the origin the browser is using.
 * We use `window.location.origin` (runtimeOrigin) as the primary source
 * so that auth works regardless of whether the user accesses the site via:
 * - https://jeremie.test (local Caddy gateway)
 * - https://dev.jeremiealcaraz.com (Cloudflare tunnel)
 *
 * PUBLIC_AUTH_BASE_URL is a fallback for cases where runtimeOrigin is unavailable
 * (e.g., SSR with no window object, but should still work).
 */
const runtimeOrigin = typeof window !== "undefined" ? window.location.origin : undefined

// Priority: runtimeOrigin > PUBLIC_AUTH_BASE_URL > hardcoded fallback
const authBaseUrl = runtimeOrigin || import.meta.env.PUBLIC_AUTH_BASE_URL || "https://jeremie.test"

export const authClient = createAuthClient({
  baseURL: authBaseUrl,
  fetchOptions: {
    credentials: "include",
  },
})

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = AuthSession extends { user: infer U } ? U : never;
