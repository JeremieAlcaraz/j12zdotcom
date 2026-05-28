import type { PublicUserProfileDto } from "@jeremie/domain"
import { coreServerApi } from "@shared/http"

const PUBLIC_PROFILE_TIMEOUT_MS = 2_500

export type PublicProfileLoadState =
  | { status: "found"; profile: PublicUserProfileDto }
  | { status: "not-found" }
  | { status: "error" }

function makeTimeoutSignal(timeoutMs: number): AbortSignal {
  if (typeof AbortSignal.timeout === "function") {
    return AbortSignal.timeout(timeoutMs)
  }

  const controller = new AbortController()
  setTimeout(() => controller.abort(), timeoutMs).unref?.()
  return controller.signal
}

export async function loadPublicProfile(profileName: string): Promise<PublicProfileLoadState> {
  const normalizedProfileName = profileName.trim()
  if (!normalizedProfileName) return { status: "not-found" }

  try {
    const response = await coreServerApi["public-profiles"][":profileName"].$get(
      { param: { profileName: normalizedProfileName } },
      {
        headers: { Accept: "application/json" },
        init: { signal: makeTimeoutSignal(PUBLIC_PROFILE_TIMEOUT_MS) },
      }
    )

    if (response.status === 404) return { status: "not-found" }
    if (!response.ok) return { status: "error" }

    const payload = await response.json()
    if (!payload.success || !payload.data) return { status: "error" }

    return { status: "found", profile: payload.data }
  } catch (error) {
    console.error("[public-profile] failed to load public profile", error)
    return { status: "error" }
  }
}
