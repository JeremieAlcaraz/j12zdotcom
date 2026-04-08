import type { APIRoute } from 'astro'
import { proxyToCore } from '@shared/http/bffProxy'

export const prerender = false

const CORE_COMMENTS_PATH = '/api/comments'

export const GET: APIRoute = async context => proxyToCore(context, CORE_COMMENTS_PATH)
export const POST: APIRoute = async context => proxyToCore(context, CORE_COMMENTS_PATH)
