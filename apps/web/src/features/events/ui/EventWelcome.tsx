export default function EventWelcome({ takeaway, isMasterclass }: { takeaway?: string; isMasterclass: boolean }) {
  return (
    <section className="event-welcome soft-section" data-tone="blue">
      <div className="soft-wrap">
        <h2>Bienvenue {isMasterclass ? 'à la masterclass' : 'à l’atelier'}{'\u00A0'}!</h2>
        <p>
          {isMasterclass
            ? 'Ici, on regarde, on essaie de comprendre et on pose toutes ses questions, même celles qu’on n’ose pas poser ailleurs.'
            : 'Ici, on essaie, on se trompe et on pose toutes ses questions, même celles qu’on n’ose pas poser ailleurs.'}
        </p>
      </div>
      <div className="event-welcome__people">
        <img src="/covers/pages/atelier-table.svg" width="1200" height="270" alt="Trois participants et deux chats autour d’une grande table" />
      </div>
      <div className="event-welcome__table">
        <p className="soft-wrap">{takeaway ?? 'Avance à ton rythme, avec tes questions.'}</p>
      </div>
    </section>
  )
}
