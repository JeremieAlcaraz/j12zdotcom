const ROOT_SELECTOR = '[data-related-events-root]'
const TRACK_SELECTOR = '[data-related-events-track]'
const CARD_SELECTOR = '.article-event-card'
const cleanups = new Set<() => void>()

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
    const nextCounter = String(index + 1)

    root.dataset.overflowing = String(overflowing)
    navigation.hidden = !overflowing
    hint.hidden = !overflowing
    if (current.textContent !== nextCounter) current.textContent = nextCounter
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

  const handlePrevious = () => scrollToCard(nearestCardIndex(track, cards) - 1)
  const handleNext = () => scrollToCard(nearestCardIndex(track, cards) + 1)
  const handleKeydown = (event: KeyboardEvent) => {
    if (event.target !== track || root.dataset.overflowing !== 'true') return

    const currentIndex = nearestCardIndex(track, cards)
    const targetIndex = {
      ArrowLeft: currentIndex - 1,
      ArrowRight: currentIndex + 1,
      Home: 0,
      End: cards.length - 1,
    }[event.key]

    if (targetIndex === undefined) return
    event.preventDefault()
    scrollToCard(targetIndex)
  }

  previous.addEventListener('click', handlePrevious)
  next.addEventListener('click', handleNext)
  track.addEventListener('keydown', handleKeydown)
  track.addEventListener('scroll', update, { passive: true })
  const resizeObserver = new ResizeObserver(update)
  resizeObserver.observe(track)
  update()

  const cleanup = () => {
    previous.removeEventListener('click', handlePrevious)
    next.removeEventListener('click', handleNext)
    track.removeEventListener('keydown', handleKeydown)
    track.removeEventListener('scroll', update)
    resizeObserver.disconnect()
    delete root.dataset.relatedEventsReady
    cleanups.delete(cleanup)
  }
  cleanups.add(cleanup)
}

function initRelatedEvents(): void {
  document.querySelectorAll<HTMLElement>(ROOT_SELECTOR).forEach(setupRelatedEvents)
}

function cleanupRelatedEvents(): void {
  for (const cleanup of [...cleanups]) cleanup()
}

function refreshRelatedEvents(): void {
  cleanupRelatedEvents()
  initRelatedEvents()
}

document.addEventListener('astro:page-load', initRelatedEvents)
document.addEventListener('astro:before-swap', cleanupRelatedEvents)
document.addEventListener('related-events:refresh', refreshRelatedEvents)
initRelatedEvents()
