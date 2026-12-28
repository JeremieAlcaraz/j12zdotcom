import type { PublicUserProfileDto } from "@jeremie/domain"
import { getInitials } from "./publicProfileDisplay"
import SoftProfileBadges from "./SoftProfileBadges"
import SoftProfileEvents from "./SoftProfileEvents"

/** Page publique d'un membre. Un champ vide n'affiche rien. */
export default function SoftPublicProfileView({ profile }: { profile: PublicUserProfileDto }) {
  const { avatarUrl, displayName, headline, bio, socialLinks, badges = [], events = [] } = profile

  return (
    <article className="soft public-profile" aria-labelledby="public-profile-title">
      <header className="public-profile__hero" data-tone="lilac">
        <div className="soft-wrap">
          <div className="public-photo">
            {avatarUrl ? <img src={avatarUrl} alt={`Photo de ${displayName}`} /> : <span aria-hidden="true">{getInitials(displayName)}</span>}
          </div>
          <div>
            <h1 id="public-profile-title">{displayName}</h1>
            {headline && <p className="soft-lead">{headline}</p>}
            {socialLinks.length > 0 && (
              <nav className="soft-actions" aria-label={`Liens de ${displayName}`}>
                {socialLinks.map((link, index) => (
                  <a
                    key={`${link.type}-${link.url}`}
                    className={index === 0 ? "soft-button" : "soft-button soft-button--outline"}
                    href={link.url}
                    target="_blank"
                    rel="me noopener noreferrer"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            )}
          </div>
        </div>
      </header>

      {bio && (
        <section className="soft-wrap public-profile__bio" aria-label="Présentation">
          <p>{bio}</p>
        </section>
      )}
      <SoftProfileBadges badges={badges} />
      <SoftProfileEvents events={events} />

      <section className="soft-wrap soft-section" aria-labelledby="ticket-titre">
        <div className="soft-band" data-tone="lilac">
          <img src="/ticket-free.svg" alt="Ticket Rose" />
          <div>
            <h2 id="ticket-titre">Et si on apprenait ensemble ?</h2>
            <p>Crée ton compte et reçois un Ticket Rose gratuit pour ton premier atelier.</p>
          </div>
          <a className="soft-button" href="/auth/signup">Recevoir mon ticket</a>
        </div>
      </section>
    </article>
  )
}
