import { useGamificationRules } from '../hooks/useGamificationRules'
import type { GamificationRewardRuleDto } from '../model/types'

type RewardRowProps = {
  reward: GamificationRewardRuleDto
}

function rewardLimitLabel(reward: GamificationRewardRuleDto) {
  if (reward.cap) {
    return `max ${reward.cap.maxCredits} sur ${reward.cap.windowDays} jours`
  }

  if (reward.category === 'event') return '1 fois par événement'
  if (reward.category === 'profile') return '1 seule fois'
  if (reward.category === 'testimonial') return 'après approbation'

  return 'après validation'
}

function RewardRow({ reward }: RewardRowProps) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-xl bg-base-200/35 px-3 py-2">
      <div className="min-w-0">
        <p className="truncate text-xs font-bold text-base-content/85">{reward.label}</p>
        <p className="mt-0.5 truncate text-[11px] font-medium text-base-content/55">{rewardLimitLabel(reward)}</p>
      </div>
      <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-black tabular-nums text-[var(--ds-primary-ink)]">
        +{reward.amount}
      </span>
    </li>
  )
}

export function LoveCoinsRulesSummary() {
  const { rules, status, error } = useGamificationRules()

  if (status === 'loading' || status === 'idle') {
    return (
      <div className="mt-3 rounded-xl bg-base-200/30 px-3 py-2 text-xs font-medium text-base-content/60">
        Chargement du barème Love Coins…
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="mt-3 rounded-xl border border-error/25 bg-error/10 px-3 py-2 text-xs font-medium text-error">
        {error ?? 'Impossible de charger le barème Love Coins.'}
      </div>
    )
  }

  if (!rules) return null

  return (
    <details className="group mt-3 rounded-2xl border border-base-content/10 bg-base-200/25 px-3 py-2" aria-label="Barème Love Coins actuel">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs marker:hidden">
        <span className="min-w-0">
          <span className="block font-black uppercase tracking-wide text-base-content">Barème Love Coins</span>
          <span className="mt-0.5 block truncate font-medium text-base-content/60">
            1 Ticket Violet = {rules.ticketRedemption.coinsPerTicket} coins
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-base-100 px-2.5 py-1 font-bold text-[var(--ds-primary-ink)] shadow-sm shadow-base-content/5 group-open:hidden">
          Voir
        </span>
        <span className="hidden shrink-0 rounded-full bg-base-100 px-2.5 py-1 font-bold text-base-content/55 shadow-sm shadow-base-content/5 group-open:inline">
          Masquer
        </span>
      </summary>

      <ul className="mt-3 grid gap-1.5">
        {rules.rewards.map(reward => (
          <RewardRow key={reward.key} reward={reward} />
        ))}
      </ul>

      <p className="mt-3 text-[11px] font-medium leading-relaxed text-base-content/55">
        Les coins sont ajoutés après validation des actions concernées.
      </p>
    </details>
  )
}

export default LoveCoinsRulesSummary
