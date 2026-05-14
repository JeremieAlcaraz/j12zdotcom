import { useCallback, useState } from 'react'

import { redeemCoinsForTicket } from '../api/wallet'
import { GamificationApiError, type WalletDto } from '../model/types'

export type RedeemCoinsStatus = 'idle' | 'loading' | 'success' | 'unauth' | 'error'

type UseRedeemCoinsOptions = {
  onSuccess?: (wallet: WalletDto) => void
  onError?: (message: string) => void
}

export type UseRedeemCoinsResult = {
  redeem: () => Promise<WalletDto | null>
  wallet: WalletDto | null
  status: RedeemCoinsStatus
  error: string | null
  isRedeeming: boolean
  reset: () => void
}

export function useRedeemCoins(options: UseRedeemCoinsOptions = {}): UseRedeemCoinsResult {
  const { onSuccess, onError } = options
  const [wallet, setWallet] = useState<WalletDto | null>(null)
  const [status, setStatus] = useState<RedeemCoinsStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const redeem = useCallback(async (): Promise<WalletDto | null> => {
    setStatus('loading')
    setError(null)

    try {
      const nextWallet = await redeemCoinsForTicket()
      setWallet(nextWallet)
      setStatus('success')
      onSuccess?.(nextWallet)
      return nextWallet
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Failed to redeem coins'
      setError(message)
      setStatus(cause instanceof GamificationApiError && cause.status === 401 ? 'unauth' : 'error')
      onError?.(message)
      return null
    }
  }, [onError, onSuccess])

  const reset = useCallback(() => {
    setStatus('idle')
    setError(null)
    setWallet(null)
  }, [])

  return {
    redeem,
    wallet,
    status,
    error,
    isRedeeming: status === 'loading',
    reset,
  }
}
