// Adapters Tracking: couche commune pour GTM/dataLayer.

export type TrackingEvent = {
  event: string
} & Record<string, unknown>

type DataLayerWithPush = {
  push: (event: TrackingEvent) => unknown
}

declare global {
  interface Window {
    dataLayer?: DataLayerWithPush
  }
}

function canTrack(): boolean {
  return typeof window !== 'undefined' && !!window.dataLayer
}

export function pushTrackingEvent(event: TrackingEvent): void {
  if (!canTrack()) {
    return
  }

  window.dataLayer?.push(event)
}

export function trackPageView(path: string, title?: string): void {
  pushTrackingEvent({
    event: 'page_view',
    page_path: path,
    page_title: title,
  })
}

export function trackCustomEvent(name: string, params: Record<string, unknown> = {}): void {
  pushTrackingEvent({
    event: name,
    ...params,
  })
}
