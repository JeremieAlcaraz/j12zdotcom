import { useGamificationRules } from '../hooks/useGamificationRules'
import type { GamificationRewardRuleDto } from '../model/types'

const REWARD_LABELS: Record<string, string> = {
  profileCompleted: 'Compléter ton profil',
  commentApproved: 'Commenter un article',
  eventAttended: 'Participer à un atelier',
  testimonialWritten: 'Écrire un avis',
  testimonialVideo: 'Enregistrer un avis vidéo',
}

function rewardLimitLabel({ cap, category }: GamificationRewardRuleDto) {
  if (cap) return cap.windowDays === 7 ? `${cap.maxCredits} fois par semaine` : `${cap.maxCredits} fois tous les ${cap.windowDays} jours`
  if (category === 'event') return 'À chaque atelier'
  if (category === 'profile') return '1 seule fois'
  return 'Après relecture'
}

/** Liste des façons de gagner des Love Coins. Styles : account-page.css. */
export function LoveCoinsRulesSummary() {
  const { rules, status } = useGamificationRules()

  if (status === 'error') return <p role="alert">La liste ne s’affiche pas pour le moment.</p>
  if (!rules) return <p role="status">Je cherche la liste…</p>

  return (
    <ul className="account-gains">
      {rules.rewards.map(reward => (
        <li key={reward.key}>
          <span>
            <b>{REWARD_LABELS[reward.key] ?? reward.label}</b>
            <small>{rewardLimitLabel(reward)}</small>
          </span>
          <span>+{reward.amount}</span>
        </li>
      ))}
    </ul>
  )
}

export default LoveCoinsRulesSummary
