import type { PublicProfileBadgeDto } from "@jeremie/domain"
import { describeBadge } from "./publicProfileDisplay"

export default function SoftProfileBadges({ badges }: { badges: PublicProfileBadgeDto[] }) {
  if (badges.length === 0) return null

  return (
    <section className="soft-wrap soft-section" aria-labelledby="badges-titre">
      <h2 id="badges-titre">Ses badges</h2>
      <ul className="public-badges">
        {badges.map(badge => {
          const { label, image } = describeBadge(badge)
          return (
            <li key={badge.id}>
              <img src={image} alt="" loading="lazy" />
              {label}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
