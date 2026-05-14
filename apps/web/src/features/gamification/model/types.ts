import type { GamificationWalletDto } from '@jeremie/domain'

export type WalletDto = GamificationWalletDto

export type WalletLoadStatus = 'idle' | 'loading' | 'ready' | 'unauth' | 'error'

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
