import {
  GAMIFICATION_REWARD_RULES,
  GAMIFICATION_TICKET_REDEMPTION_RULE,
} from '@jeremie/domain'

const rewards = GAMIFICATION_REWARD_RULES
const redemption = GAMIFICATION_TICKET_REDEMPTION_RULE

export const loveCoinsPerTicket = redemption.coinsPerTicket

export const loveCoinsRewardRows = [
  {
    action: rewards.commentApproved.label,
    coins: `+${rewards.commentApproved.amount}`,
    validation: 'Automatique après validation',
    limit: rewards.commentApproved.cap
      ? `Max ${rewards.commentApproved.cap.maxCredits} commentaires récompensés sur ${rewards.commentApproved.cap.windowDays} jours`
      : 'Selon la règle actuelle',
  },
  {
    action: 'Participation événement confirmée',
    coins: `+${rewards.eventAttended.amount}`,
    validation: "Automatique après l'événement",
    limit: '1 fois par événement',
  },
  {
    action: rewards.profileCompleted.label,
    coins: `+${rewards.profileCompleted.amount}`,
    validation: 'Automatique',
    limit: '1 seule fois',
  },
  {
    action: rewards.testimonialWritten.label,
    coins: `+${rewards.testimonialWritten.amount}`,
    validation: 'Après modération',
    limit: '1 fois par témoignage',
  },
  {
    action: rewards.testimonialVideo.label,
    coins: `+${rewards.testimonialVideo.amount}`,
    validation: 'Après modération',
    limit: '1 fois par témoignage',
  },
]

export const loveCoinsRedemptionRows = [
  {
    exchange: `${redemption.coinsPerTicket} Love Coins`,
    result: '1 Ticket Violet',
  },
]
