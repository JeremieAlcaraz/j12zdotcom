import { motion } from 'motion/react'
import type { WizardData } from '../types'

const FORMATS = [
  { type: 'text', tone: 'pale', title: 'J’écris', text: 'Quelques phrases suffisent.', coins: 30 },
  { type: 'video', tone: 'sun', title: 'Je me filme', text: 'Une minute, avec un lien vidéo.', coins: 60 },
] as const

export default function Step2Format({ onSelect }: { onSelect: (type: NonNullable<WizardData['type']>) => void }) {
  return (
    <>
      <div>
        <h2>Écrire ou parler ?</h2>
        <p className="soft-note">Choisis ce qui te vient le plus facilement.</p>
      </div>
      <div className="review-formats">
        {FORMATS.map(({ type, tone, title, text, coins }) => (
          <motion.button key={type} type="button" data-tone={tone} whileHover={{ scale: 1.02, y: -5 }} whileTap={{ scale: 0.98 }} onClick={() => onSelect(type)}>
            <h3>{title}</h3>
            <p>{text}</p>
            <span><img src="/love-coin.svg" alt="" />{coins} Love Coins</span>
          </motion.button>
        ))}
      </div>
    </>
  )
}
