import { useContext } from 'react'

import { AuthGateContextReact } from './AuthGateProvider'
import type { AuthGateApi } from './types'

export function useAuthGate(): AuthGateApi {
  const context = useContext(AuthGateContextReact)

  if (!context) {
    throw new Error('useAuthGate must be used within <AuthGateProvider>.')
  }

  return context
}
