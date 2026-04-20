import type { APIRoute } from 'astro'
import { proxyToCore } from '@shared/http/bffProxy'

const CORE_ADMIN_CONTENT_PATH = '/api/admin/content'

export const prerender = false

export const GET: APIRoute = async context => proxyToCore(context, CORE_ADMIN_CONTENT_PATH)
