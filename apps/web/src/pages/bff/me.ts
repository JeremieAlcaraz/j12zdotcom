import type { APIRoute } from 'astro';
import { proxyToCore } from '@shared/http/bffProxy';

export const prerender = false;

const CORE_ME_PATH = '/api/me';

export const GET: APIRoute = async (context) => proxyToCore(context, CORE_ME_PATH);
