type PublicProfileStateProps = {
  title: string
  message: string
  status?: "not-found" | "error"
}

export default function PublicProfileState({ title, message, status = "not-found" }: PublicProfileStateProps) {
  return (
    <section className="public-profile-state" aria-labelledby="public-profile-state-title" data-status={status}>
      <div className="public-profile-state__mark" aria-hidden="true">
        {status === "error" ? "!" : "?"}
      </div>
      <p className="public-profile-state__eyebrow">
        {status === "error" ? "Chargement impossible" : "Profil indisponible"}
      </p>
      <h1 id="public-profile-state-title">{title}</h1>
      <p>{message}</p>
      <a href="/" className="public-profile-state__link">
        Retour à l'accueil
      </a>
    </section>
  )
}
