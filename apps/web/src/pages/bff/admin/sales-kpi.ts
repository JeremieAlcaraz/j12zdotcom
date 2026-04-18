import type { APIRoute } from 'astro'
import { proxyToCore } from '@shared/http/bffProxy'

const CORE_ADMIN_SALES_KPI_PATH = '/api/admin/sales/kpi'

export const prerender = false

export const GET: APIRoute = async context => proxyToCore(context, CORE_ADMIN_SALES_KPI_PATH)
