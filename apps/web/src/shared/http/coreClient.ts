/**
 * API Client - Type-safe API calls using Hono RPC
 *
 * Public-facing client used by browser code.
 * - Browser: calls public API path on current origin
 * - Server fallback: uses internal Core URL to avoid public gateway hop
 */

import { hc } from 'hono/client';
import type { AppType } from '@jeremie/core/routes';

const PUBLIC_API_PATH = (import.meta.env.PUBLIC_CORE_URL || '/api').replace(/\/+$/, '');
const INTERNAL_CORE_BASE_URL = (
  import.meta.env.CORE_INTERNAL_BASE_URL || 'http://127.0.0.1:3000'
).replace(/\/+$/, '');

function buildBrowserApiBaseUrl() {
  const origin = typeof window !== 'undefined'
    ? window.location.origin
    : (import.meta.env.PUBLIC_SITE_ORIGIN ||
      import.meta.env.PUBLIC_AUTH_BASE_URL ||
      'https://jeremie.local'
    ).replace(/\/+$/, '');

  const path = PUBLIC_API_PATH.startsWith('/') ? PUBLIC_API_PATH : `/${PUBLIC_API_PATH}`;
  return `${origin}${path}`;
}

function buildServerApiBaseUrl() {
  return `${INTERNAL_CORE_BASE_URL}/api`;
}

const baseUrl = typeof window !== 'undefined'
  ? buildBrowserApiBaseUrl()
  : buildServerApiBaseUrl();

export const api = hc<AppType>(baseUrl);
export type ApiClient = typeof api;

/**
 * Usage Examples:
 *
 * Server-side (Astro pages):
 * ```astro
 * ---
 * import { api } from '@shared/http';
 *
 * const response = await api.items.$get();
 * const items = await response.json();
 * ---
 * ```
 *
 * Client-side (React components):
 * ```tsx
 * import { api } from '@shared/http';
 *
 * const fetchItems = async () => {
 *   const response = await api.items.$get();
 *   const data = await response.json();
 *   return data;
 * };
 * ```
 */
