import type { APIRoute } from 'astro';
import { proxyToCore } from '@shared/http/bffProxy';

export const prerender = false;

const CORE_USERS_PATH = '/api/users';

export const GET: APIRoute = async (context) => proxyToCore(context, CORE_USERS_PATH);
export const POST: APIRoute = async (context) => proxyToCore(context, CORE_USERS_PATH);
export const PUT: APIRoute = async (context) => proxyToCore(context, CORE_USERS_PATH);
export const DELETE: APIRoute = async (context) => proxyToCore(context, CORE_USERS_PATH);
