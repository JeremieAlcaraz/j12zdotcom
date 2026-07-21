const ROOT_SELECTOR = '[data-related-events-root]'
const TRACK_SELECTOR = '[data-related-events-track]'
const CARD_SELECTOR = '.article-event-card'

function nearestCardIndex(track: HTMLElement, cards: HTMLElement[]): number {
  const trackLeft = track.getBoundingClientRect().left
  let bestIndex = 0
  let bestDistance = Number.POSITIVE_INFINITY

  cards.forEach((card, index) => {
    const distance = Math.abs(card.getBoundingClientRect().left - trackLeft)
    if (distance < bestDistance) {
      bestIndex = index
      bestDistance = distance
    }
  })

  return bestIndex
}

function setupRelatedEvents(root: HTMLElement): void {
  if (root.dataset.relatedEventsReady === 'true') return

  const track = root.querySelector<HTMLElement>(TRACK_SELECTOR)
  const navigation = root.querySelector<HTMLElement>('[data-related-events-navigation]')
  const hint = root.querySelector<HTMLElement>('[data-related-events-hint]')
  const current = root.querySelector<HTMLElement>('[data-related-events-current]')
  const previous = root.querySelector<HTMLButtonElement>('[data-related-events-previous]')
  const next = root.querySelector<HTMLButtonElement>('[data-related-events-next]')
  const cards = track ? Array.from(track.querySelectorAll<HTMLElement>(CARD_SELECTOR)) : []

  if (!track || !navigation || !hint || !current || !previous || !next || cards.length < 2) return

  root.dataset.relatedEventsReady = 'true'

  const update = () => {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    const overflowing = maxScroll > 2
    const index = overflowing ? nearestCardIndex(track, cards) : 0

    root.dataset.overflowing = String(overflowing)
    navigation.hidden = !overflowing
    hint.hidden = !overflowing
    current.textContent = String(index + 1)
    previous.disabled = !overflowing || track.scrollLeft <= 2
    next.disabled = !overflowing || track.scrollLeft >= maxScroll - 2

    if (overflowing) track.setAttribute('tabindex', '0')
    else track.removeAttribute('tabindex')
  }

  const scrollToCard = (index: number) => {
    const card = cards[Math.max(0, Math.min(cards.length - 1, index))]
    if (!card) return

    const left = track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left
    track.scrollTo({
      left,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  previous.addEventListener('click', () => {
    scrollToCard(nearestCardIndex(track, cards) - 1)
  })

  next.addEventListener('click', () => {
    scrollToCard(nearestCardIndex(track, cards) + 1)
  })

  track.addEventListener('scroll', update, { passive: true })
  new ResizeObserver(update).observe(track)
  update()
}

function initRelatedEvents(): void {
  document.querySelectorAll<HTMLElement>(ROOT_SELECTOR).forEach(setupRelatedEvents)
}

document.addEventListener('astro:page-load', initRelatedEvents)
initRelatedEvents()
