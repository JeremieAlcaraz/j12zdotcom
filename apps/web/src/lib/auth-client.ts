import { createAuthClient } from "better-auth/client";

/**
 * Better Auth client for browser-side authentication flows.
 * If baseURL has no path, Better Auth appends /api/auth automatically.
 */
const runtimeOrigin = typeof window !== "undefined" ? window.location.origin : undefined;

export const authClient = createAuthClient({
  baseURL: import.meta.env.PUBLIC_AUTH_BASE_URL || runtimeOrigin || "https://jeremie.local",
  fetchOptions: {
    credentials: "include",
  },
});

export type AuthSession = typeof authClient.$Infer.Session;
export type AuthUser = AuthSession extends { user: infer U } ? U : never;
