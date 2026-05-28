import { useEffect, useState } from "react"
import {
  getMyPublicProfile,
  publicProfileToMenuTarget,
  type PublicProfileMenuTarget,
} from "../api/publicProfileSettingsApi"

const fallbackTarget = publicProfileToMenuTarget(null)

export function usePublicProfileMenuTarget(): PublicProfileMenuTarget {
  const [target, setTarget] = useState<PublicProfileMenuTarget>(fallbackTarget)

  useEffect(() => {
    let mounted = true

    async function loadTarget() {
      try {
        const profile = await getMyPublicProfile()
        if (mounted) setTarget(publicProfileToMenuTarget(profile))
      } catch {
        if (mounted) setTarget(fallbackTarget)
      }
    }

    void loadTarget()

    return () => {
      mounted = false
    }
  }, [])

  return target
}
