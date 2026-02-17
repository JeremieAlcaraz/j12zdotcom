/**
 * Core Server Client (SSR/BFF only)
 *
 * This client must be used only in server-side contexts (Astro frontmatter,
 * API routes, server actions). It targets Core through the internal network.
 */

import { hc } from 'hono/client';
import type { AppType } from '@jeremie/core/routes';

const INTERNAL_CORE_BASE_URL = (
  import.meta.env.CORE_INTERNAL_BASE_URL || 'http://127.0.0.1:3000'
).replace(/\/+$/, '');

function assertServerSide() {
  if (typeof window !== 'undefined') {
    throw new Error('coreServerApi is server-only and cannot run in the browser');
  }
}

export function createCoreServerClient(baseUrl = INTERNAL_CORE_BASE_URL) {
  assertServerSide();
  return hc<AppType>(`${baseUrl}/api`);
}

export const coreServerApi = createCoreServerClient();
export type CoreServerApiClient = typeof coreServerApi;
