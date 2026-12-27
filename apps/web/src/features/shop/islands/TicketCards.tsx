import { useState } from 'react'
import { MotionConfig, motion, type PanInfo } from 'motion/react'
import type { TicketCard } from '@features/shop/content/ticketViolet'

const SWIPE_THRESHOLD = 50

/** Pile de cartes : on fait glisser celle du dessus, ou on passe à la suivante avec le bouton. */
export const TicketCards = ({ cards: initialCards }: { cards: TicketCard[] }) => {
  const [cards, setCards] = useState(initialCards)
  const [announced, setAnnounced] = useState('')

  const showNext = () => {
    const next = [...cards.slice(1), ...cards.slice(0, 1)]
    setCards(next)
    setAnnounced(next[0]?.title ?? '')
  }

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, { offset }: PanInfo) => {
    if (Math.abs(offset.x) > SWIPE_THRESHOLD) showNext()
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="ticket-cards">
        <div>
          <h2 id="fonctionnement-titre">Comment ça marche</h2>
          <p className="soft-lead">Fais glisser les cartes pour tout savoir.</p>
          <div className="soft-actions">
            <button type="button" className="soft-button soft-button--outline" onClick={showNext}>Carte suivante</button>
          </div>
          <p className="sr-only" aria-live="polite">{announced}</p>
        </div>
        <div className="ticket-stack">
          {/* L'ordre du DOM ne bouge pas : seule la place de chaque carte dans la pile change. */}
          {initialCards.map(({ id, tone, title, text }) => {
            const place = cards.findIndex((card) => card.id === id)
            const isTop = place === 0
            return (
              <motion.article
                key={id}
                data-tone={tone}
                style={{ zIndex: cards.length - place, cursor: isTop ? 'grab' : 'default' }}
                initial={false}
                animate={{ x: 0, y: place * 20, scale: 1 - place * 0.05, rotate: [0, -4, 4][place] ?? 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                drag={isTop ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.8}
                onDragEnd={isTop ? handleDragEnd : undefined}
                whileDrag={{ cursor: 'grabbing' }}
              >
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.article>
            )
          })}
        </div>
      </div>
    </MotionConfig>
  )
}
