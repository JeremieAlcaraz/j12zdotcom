import type { GamificationWalletDto } from '@jeremie/domain'

export type WalletDto = GamificationWalletDto

export type WalletLoadStatus = 'idle' | 'loading' | 'ready' | 'unauth' | 'error'

export type GamificationRewardRuleDto = {
  key: string
  label: string
  amount: number
  category: string
  cap?: {
    maxCredits: number
    windowDays: number
  }
}

export type GamificationRulesDto = {
  rewards: GamificationRewardRuleDto[]
  ticketRedemption: {
    label: string
    coinsPerTicket: number
    ticketKind: string
  }
  monthlyFreeTicket: {
    label: string
    ticketKind: string
    grantedBalance: number
    cumulative: boolean
  }
}

export type ApiSuccess<T> = {
  success: true
  data: T
}

export type ApiFailure = {
  success: false
  error?: string
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure

export class GamificationApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'GamificationApiError'
    this.status = status
  }
}
