import { useCallback, useEffect, useState } from 'react'

import { fetchWallet } from '../api/wallet'
import { GamificationApiError, type WalletDto, type WalletLoadStatus } from '../model/types'
import { WALLET_UPDATED_EVENT } from './useRedeemCoins'

type UseWalletOptions = {
  autoLoad?: boolean
}

export type UseWalletResult = {
  wallet: WalletDto | null
  status: WalletLoadStatus
  error: string | null
  isLoading: boolean
  refresh: () => Promise<WalletDto | null>
  setWallet: (wallet: WalletDto | null) => void
}

export function useWallet(options: UseWalletOptions = {}): UseWalletResult {
  const { autoLoad = true } = options
  const [wallet, setWallet] = useState<WalletDto | null>(null)
  const [status, setStatus] = useState<WalletLoadStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async (): Promise<WalletDto | null> => {
    setStatus('loading')
    setError(null)

    try {
      const nextWallet = await fetchWallet()
      setWallet(nextWallet)
      setStatus('ready')
      return nextWallet
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Failed to fetch wallet'
      setWallet(null)
      setError(message)
      setStatus(cause instanceof GamificationApiError && cause.status === 401 ? 'unauth' : 'error')
      return null
    }
  }, [])

  useEffect(() => {
    const handleWalletUpdated = (event: Event) => {
      const nextWallet = (event as CustomEvent<WalletDto>).detail
      if (!nextWallet) return
      setWallet(nextWallet)
      setStatus('ready')
      setError(null)
    }

    window.addEventListener(WALLET_UPDATED_EVENT, handleWalletUpdated)
    return () => {
      window.removeEventListener(WALLET_UPDATED_EVENT, handleWalletUpdated)
    }
  }, [])

  useEffect(() => {
    if (!autoLoad) return

    let mounted = true
    setStatus('loading')
    setError(null)

    void fetchWallet()
      .then(nextWallet => {
        if (!mounted) return
        setWallet(nextWallet)
        setStatus('ready')
      })
      .catch(cause => {
        if (!mounted) return
        const message = cause instanceof Error ? cause.message : 'Failed to fetch wallet'
        setWallet(null)
        setError(message)
        setStatus(cause instanceof GamificationApiError && cause.status === 401 ? 'unauth' : 'error')
      })

    return () => {
      mounted = false
    }
  }, [autoLoad])

  return {
    wallet,
    status,
    error,
    isLoading: status === 'loading',
    refresh,
    setWallet,
  }
}
