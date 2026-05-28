import { useCallback, useState, type MouseEvent, type ReactNode } from 'react'

import type { AuthGateOptions } from './types'
import { useAuthGate } from './useAuthGate'

interface AuthRequiredActionRenderProps {
  isPending: boolean
  onClick: (event?: MouseEvent<HTMLElement>) => Promise<void>
}

interface AuthRequiredActionProps extends AuthGateOptions {
  onAllowed: () => void | Promise<void>
  children: (props: AuthRequiredActionRenderProps) => ReactNode
}

export default function AuthRequiredAction({
  children,
  onAllowed,
  onBlocked,
  onUnauthenticated,
  reason,
  redirectTo,
  unauthenticatedRedirectUrl,
}: AuthRequiredActionProps) {
  const { run } = useAuthGate()
  const [isPending, setIsPending] = useState(false)

  const onClick = useCallback(
    async (event?: MouseEvent<HTMLElement>) => {
      if (event?.defaultPrevented) return
      if (isPending) return

      setIsPending(true)
      try {
        await run(async () => onAllowed(), {
          reason,
          onBlocked,
          onUnauthenticated,
          redirectTo,
          unauthenticatedRedirectUrl,
        })
      } finally {
        setIsPending(false)
      }
    },
    [isPending, onAllowed, onBlocked, onUnauthenticated, reason, redirectTo, run, unauthenticatedRedirectUrl]
  )

  return <>{children({ isPending, onClick })}</>
}
