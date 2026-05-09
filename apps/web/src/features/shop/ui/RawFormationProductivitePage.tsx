import { useState, type ReactNode } from 'react'
import { ArrowRight, CheckCircle2, ChevronDown, Feather, Layout, Maximize2, Sparkles } from 'lucide-react'

const BOOKING_URL = 'https://cal.com/jeremiealcaraz/rdv-decouverte'

const beforeItems = [
  "Tu as essayé de copier des templates complexes qui finissent à l'abandon.",
  "L'idée même d'ouvrir ton Notion te crée une légère anxiété.",
  "Tu passes plus de temps à paramétrer ton outil qu'à avancer sur tes projets.",
]

const afterItems = [
  "Un système minimaliste qui ne contient que ce qui t'est vraiment utile.",
  'Une clarté immédiate : tu sais exactement où trouver et où ranger.',
  "Un outil qui se fond dans ton quotidien au lieu de t'imposer son rythme.",
]

const modules = [
  {
    icon: <Maximize2 className="formation-raw-module-icon" aria-hidden="true" />,
    tone: 'blush',
    title: "1. L'Épuration",
    desc: "Faire le vide. Identifier ce qui est vraiment essentiel pour toi et laisser partir le reste. La base de la charge mentale allégée.",
  },
  {
    icon: <Layout className="formation-raw-module-icon" aria-hidden="true" />,
    tone: 'sage',
    title: "2. L'Architecture",
    desc: 'Construire tes fondations sur Notion. Les bases de données essentielles, structurées de manière logique et connectée.',
  },
  {
    icon: <Sparkles className="formation-raw-module-icon" aria-hidden="true" />,
    tone: 'lavender',
    title: '3. La Douceur',
    desc: "Rendre l'outil agréable. Design, espaces de respiration, et routines de maintenance pour que ton système survive au temps.",
  },
]

const faqs = [
  {
    q: 'Faut-il déjà connaître Notion ?',
    a: 'Absolument pas. Nous reverrons les bases nécessaires de manière très pragmatique. Aucun jargon inutile.',
  },
  {
    q: 'Combien de temps cela va-t-il me prendre ?',
    a: "L'objectif n'est pas d'y passer tes week-ends. Les sessions sont conçues pour être courtes, digestes et directement applicables sur ton propre espace.",
  },
  {
    q: "Comment se déroule l'accompagnement ?",
    a: "Après notre appel découverte pour valider que cette approche te correspond, nous planifions nos sessions. C'est du sur-mesure, adapté à ton cerveau.",
  },
]

const BookingLink = ({ children, className }: { children: ReactNode; className?: string }) => (
  <a className={className} href={BOOKING_URL} target="_blank" rel="noreferrer">
    {children}
  </a>
)

const FAQItem = ({ question, answer }: { question: string; answer: string }) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="formation-raw-faq-item">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="formation-raw-faq-button"
        aria-expanded={isOpen}
      >
        <span>{question}</span>
        <ChevronDown className={`formation-raw-chevron ${isOpen ? 'is-open' : ''}`} aria-hidden="true" />
      </button>
      <div className={`formation-raw-faq-panel ${isOpen ? 'is-open' : ''}`}>
        <div className="formation-raw-faq-answer">{answer}</div>
      </div>
    </div>
  )
}

export const RawFormationProductivitePage = () => {
  return (
    <main className="formation-raw-page" aria-label="Page de vente Formation Notion Productivité Douce">
      <style>{rawFormationStyles}</style>

      <section className="formation-raw-hero">
        <div className="formation-raw-glow formation-raw-glow-hero" aria-hidden="true" />
        <div className="formation-raw-container formation-raw-container-narrow formation-raw-center formation-raw-reveal">
          <span className="formation-raw-pill">Formation Notion • Productivité Douce</span>
          <h1>
            Moins d&apos;outils.
            <br />
            <span>Plus d&apos;espace pour penser.</span>
          </h1>
          <p className="formation-raw-hero-text">
            Construis un espace Notion simple, fiable et vraiment utile. Une méthode pour t&apos;organiser sans stress,
            sans culpabilité et retrouver une charge mentale légère.
          </p>

          <div className="formation-raw-hero-actions">
            <BookingLink className="formation-raw-button formation-raw-button-primary">
              Réserver un appel découverte
              <ArrowRight className="formation-raw-arrow" aria-hidden="true" />
            </BookingLink>
            <span className="formation-raw-price">À partir de 600 €</span>
          </div>
        </div>
      </section>

      <section className="formation-raw-before-after">
        <div className="formation-raw-container">
          <div className="formation-raw-two-cols">
            <div>
              <h2 className="formation-raw-kicker formation-raw-muted">Avant</h2>
              <ul className="formation-raw-list formation-raw-list-before">
                {beforeItems.map((item) => (
                  <li key={item}>
                    <span aria-hidden="true" />
                    <p>{item}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="formation-raw-kicker">L&apos;approche douce</h2>
              <ul className="formation-raw-list formation-raw-list-after">
                {afterItems.map((item) => (
                  <li key={item}>
                    <CheckCircle2 className="formation-raw-check" aria-hidden="true" />
                    <p>{item}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="formation-raw-statement">
        <div className="formation-raw-container formation-raw-container-narrow formation-raw-center">
          <Feather className="formation-raw-feather" aria-hidden="true" />
          <h2>La productivité ne devrait pas ressembler à une punition.</h2>
          <p>
            Mon but n&apos;est pas de faire de toi une machine à cocher des cases. C&apos;est de construire, ensemble,
            une fondation invisible qui soutient tes journées, protège ton attention et honore ton rythme.
          </p>
        </div>
      </section>

      <section className="formation-raw-modules">
        <div className="formation-raw-container">
          <div className="formation-raw-center formation-raw-section-heading">
            <h2>Le parcours</h2>
            <p>Une transformation étape par étape, à ton rythme.</p>
          </div>

          <div className="formation-raw-module-grid">
            {modules.map((module) => (
              <article className="formation-raw-module-card" key={module.title}>
                <div className={`formation-raw-module-badge is-${module.tone}`}>{module.icon}</div>
                <h3>{module.title}</h3>
                <p>{module.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="formation-raw-testimonial">
        <div className="formation-raw-container formation-raw-center">
          <div className="formation-raw-quote-mark" aria-hidden="true">&quot;</div>
          <blockquote>
            J&apos;ai enfin arrêté de me battre contre mon système d&apos;organisation. J&apos;ai un Notion qui me ressemble,
            tout en douceur. C&apos;est un soulagement quotidien.
          </blockquote>
          <p>— Camille, Créatrice Indépendante</p>
        </div>
      </section>

      <section className="formation-raw-faq">
        <div className="formation-raw-container formation-raw-container-faq">
          <h2>Quelques précisions</h2>
          <div className="formation-raw-faq-list">
            {faqs.map((faq) => (
              <FAQItem key={faq.q} question={faq.q} answer={faq.a} />
            ))}
          </div>
        </div>
      </section>

      <section className="formation-raw-final">
        <div className="formation-raw-glow formation-raw-glow-final" aria-hidden="true" />
        <div className="formation-raw-container formation-raw-container-final formation-raw-center">
          <h2>On en discute calmement ?</h2>
          <p>
            Réserve un créneau de 30 minutes. C&apos;est sans engagement et sans pression de vente. Juste une
            conversation pour comprendre tes besoins.
          </p>
          <BookingLink className="formation-raw-button formation-raw-button-primary">
            Réserver mon appel découverte
            <ArrowRight className="formation-raw-arrow" aria-hidden="true" />
          </BookingLink>
        </div>
      </section>
    </main>
  )
}

const rawFormationStyles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500&family=Lora:ital,wght@0,400;0,500;1,400&display=swap');

.formation-raw-page {
  --formation-raw-cream: #fcfbf8;
  --formation-raw-ink: #3a3a35;
  --formation-raw-ink-light: #5a5a55;
  --formation-raw-sage: #e0e5df;
  --formation-raw-lavender: #e3e1e8;
  --formation-raw-blush: #f2ebe8;
  --formation-raw-sand: #f0eae1;

  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
  background: var(--formation-raw-cream);
  color: var(--formation-raw-ink);
  font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

.formation-raw-page,
.formation-raw-page * {
  cursor: auto;
  box-sizing: border-box;
}

.formation-raw-page::selection {
  background: var(--formation-raw-sage);
  color: var(--formation-raw-ink);
}

.formation-raw-container {
  width: min(100%, 64rem);
  margin: 0 auto;
  padding: 0 1.5rem;
}

.formation-raw-container-narrow {
  width: min(100%, 48rem);
}

.formation-raw-container-faq {
  width: min(100%, 48rem);
}

.formation-raw-container-final {
  width: min(100%, 42rem);
}

.formation-raw-center {
  text-align: center;
}

.formation-raw-hero {
  position: relative;
  overflow: hidden;
  padding: 10rem 0 6rem;
}

.formation-raw-glow {
  position: absolute;
  z-index: 0;
  border-radius: 999px;
  pointer-events: none;
  filter: blur(110px);
}

.formation-raw-glow-hero {
  top: -6rem;
  left: 50%;
  width: 50rem;
  height: 50rem;
  transform: translateX(-50%);
  background: color-mix(in srgb, var(--formation-raw-lavender) 72%, transparent);
}

.formation-raw-glow-final {
  top: 50%;
  left: 50%;
  width: 38rem;
  height: 38rem;
  transform: translate(-50%, -50%);
  background: color-mix(in srgb, var(--formation-raw-sage) 72%, transparent);
}

.formation-raw-hero > .formation-raw-container,
.formation-raw-final > .formation-raw-container {
  position: relative;
  z-index: 1;
}

.formation-raw-reveal {
  animation: formation-raw-rise 0.8s ease-out both;
}

@keyframes formation-raw-rise {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.formation-raw-pill {
  display: inline-block;
  margin-bottom: 2rem;
  border-radius: 999px;
  background: var(--formation-raw-blush);
  padding: 0.45rem 1rem;
  color: var(--formation-raw-ink-light);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.formation-raw-page h1,
.formation-raw-page h2,
.formation-raw-page h3,
.formation-raw-faq-button,
.formation-raw-testimonial blockquote {
  font-family: 'Lora', ui-serif, Georgia, serif;
  font-weight: 400;
  letter-spacing: -0.035em;
}

.formation-raw-page h1 {
  margin: 0 0 2rem;
  color: var(--formation-raw-ink);
  font-size: clamp(3.1rem, 8vw, 5.7rem);
  line-height: 1.08;
}

.formation-raw-page h1 span {
  color: color-mix(in srgb, var(--formation-raw-ink) 82%, transparent);
  font-style: italic;
}

.formation-raw-hero-text {
  max-width: 40rem;
  margin: 0 auto 3rem;
  color: var(--formation-raw-ink-light);
  font-size: clamp(1.08rem, 2vw, 1.25rem);
  font-weight: 300;
  line-height: 1.75;
}

.formation-raw-hero-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.formation-raw-button {
  display: inline-flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  border-radius: 999px;
  background: var(--formation-raw-ink);
  padding: 1rem 2rem;
  color: var(--formation-raw-cream);
  font-size: 0.92rem;
  font-weight: 500;
  text-decoration: none;
  transition: background 180ms ease, transform 180ms ease;
}

.formation-raw-button:hover {
  background: color-mix(in srgb, var(--formation-raw-ink) 92%, white);
  transform: translateY(-1px);
}

.formation-raw-arrow {
  width: 1rem;
  height: 1rem;
  transition: transform 180ms ease;
}

.formation-raw-button:hover .formation-raw-arrow {
  transform: translateX(0.2rem);
}

.formation-raw-price {
  color: color-mix(in srgb, var(--formation-raw-ink-light) 62%, transparent);
  font-size: 0.9rem;
}

.formation-raw-before-after {
  background: color-mix(in srgb, var(--formation-raw-sand) 38%, transparent);
  padding: 6rem 0;
}

.formation-raw-two-cols {
  display: grid;
  gap: 3rem;
}

.formation-raw-kicker {
  margin: 0 0 1.5rem;
  color: var(--formation-raw-ink);
  font-family: 'Inter', ui-sans-serif, system-ui, sans-serif !important;
  font-size: 0.82rem;
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.formation-raw-kicker.formation-raw-muted {
  color: var(--formation-raw-ink-light);
}

.formation-raw-list {
  display: grid;
  gap: 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.formation-raw-list li {
  display: flex;
  gap: 1rem;
}

.formation-raw-list p {
  margin: 0;
  line-height: 1.72;
}

.formation-raw-list-before li {
  color: color-mix(in srgb, var(--formation-raw-ink-light) 72%, transparent);
}

.formation-raw-list-before span {
  width: 0.4rem;
  height: 0.4rem;
  flex: 0 0 auto;
  margin-top: 0.65rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--formation-raw-ink) 20%, transparent);
}

.formation-raw-list-after li {
  color: var(--formation-raw-ink);
}

.formation-raw-check {
  width: 1.25rem;
  height: 1.25rem;
  flex: 0 0 auto;
  margin-top: 0.1rem;
  color: color-mix(in srgb, #70806f 78%, var(--formation-raw-sage));
}

.formation-raw-statement {
  padding: 8rem 0;
}

.formation-raw-feather {
  width: 2rem;
  height: 2rem;
  margin: 0 auto 2rem;
  color: color-mix(in srgb, var(--formation-raw-ink) 20%, transparent);
}

.formation-raw-statement h2 {
  margin: 0;
  font-size: clamp(2.05rem, 5vw, 3.5rem);
  line-height: 1.16;
}

.formation-raw-statement p {
  margin: 2rem auto 0;
  color: var(--formation-raw-ink-light);
  font-size: 1.1rem;
  font-weight: 300;
  line-height: 1.8;
}

.formation-raw-modules {
  border-top: 1px solid color-mix(in srgb, var(--formation-raw-sand) 64%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--formation-raw-sand) 64%, transparent);
  background: #ffffff;
  padding: 6rem 0;
}

.formation-raw-section-heading {
  margin-bottom: 4rem;
}

.formation-raw-section-heading h2,
.formation-raw-faq h2,
.formation-raw-final h2 {
  margin: 0 0 1rem;
  font-size: clamp(2rem, 4vw, 3.4rem);
  line-height: 1.18;
}

.formation-raw-section-heading p,
.formation-raw-final p {
  margin: 0;
  color: var(--formation-raw-ink-light);
  font-weight: 300;
  line-height: 1.75;
}

.formation-raw-module-grid {
  display: grid;
  gap: 2rem;
}

.formation-raw-module-card {
  border: 1px solid color-mix(in srgb, var(--formation-raw-sand) 62%, transparent);
  border-radius: 1.5rem;
  background: var(--formation-raw-cream);
  padding: 2rem;
  transition: transform 180ms ease;
}

.formation-raw-module-card:hover {
  transform: translateY(-5px);
}

.formation-raw-module-badge {
  display: flex;
  width: 3rem;
  height: 3rem;
  align-items: center;
  justify-content: center;
  margin-bottom: 1.5rem;
  border-radius: 999px;
  color: var(--formation-raw-ink);
}

.formation-raw-module-badge.is-blush { background: color-mix(in srgb, var(--formation-raw-blush) 50%, transparent); }
.formation-raw-module-badge.is-sage { background: color-mix(in srgb, var(--formation-raw-sage) 50%, transparent); }
.formation-raw-module-badge.is-lavender { background: color-mix(in srgb, var(--formation-raw-lavender) 50%, transparent); }

.formation-raw-module-icon {
  width: 1.25rem;
  height: 1.25rem;
}

.formation-raw-module-card h3 {
  margin: 0 0 0.75rem;
  font-size: 1.25rem;
}

.formation-raw-module-card p {
  margin: 0;
  color: var(--formation-raw-ink-light);
  font-size: 0.92rem;
  line-height: 1.75;
}

.formation-raw-testimonial {
  padding: 6rem 0;
}

.formation-raw-quote-mark {
  margin-bottom: 1.5rem;
  color: var(--formation-raw-lavender);
  font-family: 'Lora', ui-serif, Georgia, serif;
  font-size: 3rem;
  line-height: 1;
}

.formation-raw-testimonial blockquote {
  max-width: 56rem;
  margin: 0 auto 2rem;
  font-size: clamp(1.65rem, 4vw, 2.55rem);
  line-height: 1.4;
}

.formation-raw-testimonial p {
  margin: 0;
  color: var(--formation-raw-ink-light);
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.15em;
  text-transform: uppercase;
}

.formation-raw-faq {
  background: color-mix(in srgb, var(--formation-raw-sand) 24%, transparent);
  padding: 6rem 0;
}

.formation-raw-faq h2 {
  text-align: center;
  margin-bottom: 3rem;
}

.formation-raw-faq-list {
  display: grid;
  gap: 1rem;
}

.formation-raw-faq-item {
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--formation-raw-sand) 62%, transparent);
  border-radius: 0.9rem;
  background: var(--formation-raw-cream);
}

.formation-raw-faq-button {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border: 0;
  background: transparent;
  padding: 1.25rem 1.5rem;
  color: var(--formation-raw-ink);
  text-align: left;
  font-size: 1.12rem;
  transition: background 180ms ease;
}

.formation-raw-faq-button:hover {
  background: color-mix(in srgb, var(--formation-raw-sand) 12%, transparent);
}

.formation-raw-chevron {
  width: 1.25rem;
  height: 1.25rem;
  flex: 0 0 auto;
  color: var(--formation-raw-ink-light);
  transition: transform 260ms ease;
}

.formation-raw-chevron.is-open {
  transform: rotate(180deg);
}

.formation-raw-faq-panel {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 260ms ease, opacity 260ms ease;
}

.formation-raw-faq-panel.is-open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.formation-raw-faq-answer {
  min-height: 0;
  overflow: hidden;
  padding: 0 1.5rem;
  color: var(--formation-raw-ink-light);
  font-weight: 300;
  line-height: 1.75;
}

.formation-raw-faq-panel.is-open .formation-raw-faq-answer {
  padding-bottom: 1.5rem;
}

.formation-raw-final {
  position: relative;
  overflow: hidden;
  padding: 8rem 0;
}

.formation-raw-final p {
  margin: 0 auto 2.5rem;
  font-size: 1.08rem;
}

@media (min-width: 640px) {
  .formation-raw-hero-actions {
    flex-direction: row;
  }

  .formation-raw-button {
    width: auto;
  }
}

@media (min-width: 768px) {
  .formation-raw-two-cols {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6rem;
  }

  .formation-raw-module-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .formation-raw-hero {
    padding-top: 7rem;
  }

  .formation-raw-before-after,
  .formation-raw-modules,
  .formation-raw-testimonial,
  .formation-raw-faq {
    padding: 4.5rem 0;
  }

  .formation-raw-statement,
  .formation-raw-final {
    padding: 6rem 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .formation-raw-reveal,
  .formation-raw-button,
  .formation-raw-arrow,
  .formation-raw-module-card,
  .formation-raw-chevron,
  .formation-raw-faq-panel {
    animation: none;
    transition: none;
  }
}
`
