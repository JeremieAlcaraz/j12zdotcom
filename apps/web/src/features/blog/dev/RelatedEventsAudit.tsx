import React, { useEffect, useMemo, useState } from 'react'
import ArticleRelatedEvents from '@/features/blog/components/sources/core/article-related-events'
import type { ArticleEventCardEvent } from '@/features/blog/components/sources/core/article-event-card'

const events: ArticleEventCardEvent[] = [
  {
    id: 'productivite-douce-planifier-sans-epuiser-juillet-2026',
    title: 'Productivité douce : planifier',
    eventDate: '2026-07-30T12:30:00+02:00',
    eventDateLabel: 'Jeu 30 Juil · 12h30',
    location: 'En ligne',
    image: '/covers/events/productivite-douce-planifier-sans-epuiser-juillet-2026.svg',
    excerpt: 'Apprends à planifier tes semaines avec clarté, sans surcharge ni culpabilité.',
    isPast: false,
  },
  {
    id: 'second-cerveau-notion-version-legere-aout-2026',
    title: 'Second Cerveau Notion léger',
    eventDate: '2026-08-13T12:30:00+02:00',
    eventDateLabel: 'Jeu 13 Aoû · 12h30',
    location: 'En ligne',
    image: '/covers/events/second-cerveau-notion-version-legere-aout-2026.svg',
    excerpt: 'Crée un second cerveau simple pour capturer, organiser et retrouver l’essentiel.',
    isPast: false,
  },
  {
    id: 'initiation-codex-bases-juillet-2026',
    title: 'Initiation Codex : les bases',
    eventDate: '2026-07-16T12:30:00+02:00',
    eventDateLabel: 'Jeu 16 Juil · 12h30',
    location: 'En ligne',
    image: '/covers/events/initiation-codex-bases-juillet-2026.svg',
    excerpt: 'Une masterclass pour découvrir Codex sans se perdre dans le bruit de l’IA.',
    isPast: true,
  },
  {
    id: 'h-ia-loween-liberons-les-fantomes-de-ta-productivite-avec',
    title: 'H-IA-loween : Notion & IA',
    eventDate: '2024-10-29T14:00:00+01:00',
    eventDateLabel: 'Mar 29 Oct · 14h00',
    location: 'En ligne',
    image: '/covers/events/h-ia-loween-liberons-les-fantomes-de-ta-productivite-avec.svg',
    excerpt: 'Libère les fantômes de ta productivité avec une approche légère de Notion et de l’IA.',
    replayUrl: 'https://www.youtube.com/watch?v=C-5RjjffCPM&t',
    isPast: true,
  },
  {
    id: 'atelier-notion-structurer-votre-emploi-du-temps',
    title: 'Structurer son Emploi du Temps',
    eventDate: '2024-09-24T14:00:00+02:00',
    eventDateLabel: 'Mar 24 Sep · 14h00',
    location: 'En ligne',
    image: '/covers/events/atelier-notion-structurer-votre-emploi-du-temps.svg',
    excerpt: 'Structure un emploi du temps réaliste et soutenable dans Notion.',
    isPast: true,
  },
]

const counts = [0, 1, 2, 3, 5] as const
const widths = {
  mobile: { label: 'Mobile · 360 px', value: 360 },
  tablet: { label: 'Tablette · 560 px', value: 560 },
  article: { label: 'Article · 720 px', value: 720 },
} as const

type Theme = 'morning' | 'night'
type Width = keyof typeof widths

export default function RelatedEventsAudit() {
  const [theme, setTheme] = useState<Theme>('morning')
  const [count, setCount] = useState<(typeof counts)[number]>(5)
  const [width, setWidth] = useState<Width>('article')
  const selectedEvents = useMemo(() => events.slice(0, count), [count])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.dispatchEvent(new CustomEvent('related-events:refresh'))
  }, [count, theme, width])

  return (
    <main className="min-h-screen bg-base-200 px-4 py-8 text-base-content md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-base-300 bg-base-100 p-6 shadow-sm">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-primary">Audit dev · #1215</p>
          <h1 className="mt-2 text-3xl font-black">ArticleRelatedEvents — audit premium</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed opacity-75">
            Surface reproductible pour contrôler la cardinalité, le thème, le reflow, les statuts et la netteté des covers sans créer d’articles temporaires.
          </p>
        </header>

        <section className="grid gap-4 rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm md:grid-cols-3">
          <fieldset>
            <legend className="mb-2 text-xs font-black uppercase tracking-wide opacity-60">Thème</legend>
            <div className="flex flex-wrap gap-2">
              {(['morning', 'night'] as Theme[]).map(value => (
                <button key={value} type="button" className={`btn btn-sm ${theme === value ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTheme(value)}>
                  {value === 'night' ? 'Dark / night' : 'Morning'}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-xs font-black uppercase tracking-wide opacity-60">Événements</legend>
            <div className="flex flex-wrap gap-2">
              {counts.map(value => (
                <button key={value} type="button" className={`btn btn-sm ${count === value ? 'btn-primary' : 'btn-outline'}`} onClick={() => setCount(value)}>
                  {value}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-xs font-black uppercase tracking-wide opacity-60">Conteneur</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(widths) as Width[]).map(value => (
                <button key={value} type="button" className={`btn btn-sm ${width === value ? 'btn-primary' : 'btn-outline'}`} onClick={() => setWidth(value)}>
                  {widths[value].label}
                </button>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="rounded-3xl border border-warning/30 bg-warning/10 p-5 text-sm leading-relaxed">
          <strong>Diagnostic cover :</strong> les SVG canoniques embarquent déjà titre, format, date et lieu. À petite taille, ces textes deviennent très denses ; l’ancien badge UI superposé et le zoom hover accentuaient la concurrence et le flou. Cette passe place le statut hors de l’image et désactive le zoom des covers compactes.
        </section>

        <section className="overflow-auto rounded-[2rem] border border-base-300 bg-base-100 p-5 shadow-xl md:p-8">
          <div className="mx-auto transition-[max-width] duration-200" style={{ maxWidth: widths[width].value }}>
            {count === 0 && (
              <p className="rounded-2xl border border-dashed border-base-300 p-6 text-center text-sm opacity-60">
                Zone attendue vide : le composant ne rend aucune section pour 0 événement.
              </p>
            )}
            <ArticleRelatedEvents
              title="Les événements liés au sujet"
              eventSlugs={selectedEvents.map(event => event.id)}
              events={selectedEvents}
            />
          </div>
        </section>
      </div>
    </main>
  )
}
