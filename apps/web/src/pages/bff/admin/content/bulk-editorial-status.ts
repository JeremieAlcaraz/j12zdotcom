import type { APIRoute } from 'astro'
import { proxyToCore } from '@shared/http/bffProxy'

const CORE_ADMIN_CONTENT_BULK_EDITORIAL_STATUS_PATH = '/api/admin/content/bulk-editorial-status'

export const prerender = false

export const POST: APIRoute = async context =>
  proxyToCore(context, CORE_ADMIN_CONTENT_BULK_EDITORIAL_STATUS_PATH)
