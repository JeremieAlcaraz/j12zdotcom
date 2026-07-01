import { useCallback, useEffect, useState } from 'react'

import { fetchGamificationRules } from '../api/wallet'
import type { GamificationRulesDto, WalletLoadStatus } from '../model/types'

export type UseGamificationRulesResult = {
  rules: GamificationRulesDto | null
  status: WalletLoadStatus
  error: string | null
  isLoading: boolean
  refresh: () => Promise<GamificationRulesDto | null>
}

export function useGamificationRules(): UseGamificationRulesResult {
  const [rules, setRules] = useState<GamificationRulesDto | null>(null)
  const [status, setStatus] = useState<WalletLoadStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async (): Promise<GamificationRulesDto | null> => {
    setStatus('loading')
    setError(null)

    try {
      const nextRules = await fetchGamificationRules()
      setRules(nextRules)
      setStatus('ready')
      return nextRules
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Failed to fetch gamification rules'
      setRules(null)
      setError(message)
      setStatus('error')
      return null
    }
  }, [])

  useEffect(() => {
    let mounted = true
    setStatus('loading')
    setError(null)

    void fetchGamificationRules()
      .then(nextRules => {
        if (!mounted) return
        setRules(nextRules)
        setStatus('ready')
      })
      .catch(cause => {
        if (!mounted) return
        const message = cause instanceof Error ? cause.message : 'Failed to fetch gamification rules'
        setRules(null)
        setError(message)
        setStatus('error')
      })

    return () => {
      mounted = false
    }
  }, [])

  return {
    rules,
    status,
    error,
    isLoading: status === 'loading',
    refresh,
  }
}
