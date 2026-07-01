import type { ApiResult, GamificationRulesDto, WalletDto } from '../model/types'
import { GamificationApiError } from '../model/types'

async function parseJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T
  } catch {
    return null
  }
}

function apiErrorMessage(payload: ApiResult<unknown> | null, fallback: string): string {
  return payload && !payload.success && payload.error ? payload.error : fallback
}

export async function fetchWallet(): Promise<WalletDto> {
  const response = await fetch('/api/me/wallet', { credentials: 'include' })
  const payload = await parseJson<ApiResult<WalletDto>>(response)

  if (response.status === 401) {
    throw new GamificationApiError(apiErrorMessage(payload, 'Unauthorized'), 401)
  }

  if (!response.ok || !payload?.success) {
    throw new GamificationApiError(apiErrorMessage(payload, 'Failed to fetch wallet'), response.status)
  }

  return payload.data
}

export async function redeemCoinsForTicket(): Promise<WalletDto> {
  const response = await fetch('/api/me/coins/redeem', {
    method: 'POST',
    credentials: 'include',
  })
  const payload = await parseJson<ApiResult<WalletDto>>(response)

  if (response.status === 401) {
    throw new GamificationApiError(apiErrorMessage(payload, 'Unauthorized'), 401)
  }

  if (!response.ok || !payload?.success) {
    throw new GamificationApiError(apiErrorMessage(payload, 'Failed to redeem coins'), response.status)
  }

  return payload.data
}

export async function fetchGamificationRules(): Promise<GamificationRulesDto> {
  const response = await fetch('/api/gamification/rules', { credentials: 'include' })
  const payload = await parseJson<ApiResult<GamificationRulesDto>>(response)

  if (!response.ok || !payload?.success) {
    throw new GamificationApiError(apiErrorMessage(payload, 'Failed to fetch gamification rules'), response.status)
  }

  return payload.data
}
