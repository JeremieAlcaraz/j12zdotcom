import type { APIContext } from 'astro';

const CORE_INTERNAL_BASE_URL = (
  import.meta.env.CORE_INTERNAL_BASE_URL || 'http://127.0.0.1:3000'
).replace(/\/+$/, '');

function buildCoreTargetUrl(context: APIContext, corePath: string) {
  const requestUrl = new URL(context.request.url);
  const normalizedPath = corePath.startsWith('/') ? corePath : `/${corePath}`;
  const target = new URL(`${CORE_INTERNAL_BASE_URL}${normalizedPath}`);
  target.search = requestUrl.search;
  return target.toString();
}

function buildForwardHeaders(context: APIContext) {
  const headers = new Headers();
  const requestUrl = new URL(context.request.url);

  const cookie = context.request.headers.get('cookie');
  const contentType = context.request.headers.get('content-type');
  const accept = context.request.headers.get('accept');
  const acceptLanguage = context.request.headers.get('accept-language');
  const userAgent = context.request.headers.get('user-agent');
  const origin = context.request.headers.get('origin');
  const referer = context.request.headers.get('referer');

  if (cookie) headers.set('cookie', cookie);
  if (contentType) headers.set('content-type', contentType);
  if (accept) headers.set('accept', accept);
  if (acceptLanguage) headers.set('accept-language', acceptLanguage);
  if (userAgent) headers.set('user-agent', userAgent);
  if (origin) headers.set('origin', origin);
  if (referer) headers.set('referer', referer);

  // Preserve browser-facing request context for auth/session checks.
  headers.set('x-forwarded-proto', requestUrl.protocol.replace(':', ''));
  headers.set('x-forwarded-host', requestUrl.host);
  headers.set('x-forwarded-uri', requestUrl.pathname + requestUrl.search);

  const forwardedFor = context.request.headers.get('x-forwarded-for');
  const realIp = context.request.headers.get('x-real-ip');
  if (forwardedFor) headers.set('x-forwarded-for', forwardedFor);
  if (realIp) headers.set('x-real-ip', realIp);

  return headers;
}

export async function proxyToCore(context: APIContext, corePath: string) {
  const method = context.request.method.toUpperCase();
  const hasBody = !(method === 'GET' || method === 'HEAD');
  const targetUrl = buildCoreTargetUrl(context, corePath);
  const headers = buildForwardHeaders(context);
  const body = hasBody ? await context.request.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
      redirect: 'manual',
    });

    const responseHeaders = new Headers();
    const contentType = upstream.headers.get('content-type');
    if (contentType) responseHeaders.set('content-type', contentType);

    return new Response(await upstream.arrayBuffer(), {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'BFF upstream error',
      }),
      {
        status: 502,
        headers: { 'content-type': 'application/json' },
      }
    );
  }
}
