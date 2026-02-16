/**
 * API Client - Type-safe API calls using Hono RPC
 *
 * This client provides end-to-end type safety between the frontend and backend.
 * Types are automatically inferred from the Core API routes.
 */

import { hc } from 'hono/client';
import type { AppType } from '@jeremie/core/routes';
import type { ItemCreate } from '@jeremie/shared/types';

type ItemsApiShim = {
  items: {
    $get: () => Promise<Response>;
    $post: (args: { json: ItemCreate }) => Promise<Response>;
  };
};

export type ApiClient = ReturnType<typeof hc<AppType>> & ItemsApiShim;

/**
 * API Client Instance
 *
 * Configuration:
 * - baseUrl: Gateway URL (same origin, no CORS)
 * - Uses http://localhost/api in development
 * - Should use https://your-domain.com/api in production
 */
export const api = hc<AppType>('http://localhost/api') as ApiClient;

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
