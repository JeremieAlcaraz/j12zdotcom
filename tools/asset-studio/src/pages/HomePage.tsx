import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_20%_15%,rgba(196,181,253,.28),transparent_45%),radial-gradient(circle_at_80%_85%,rgba(244,114,182,.18),transparent_42%),linear-gradient(to_bottom,#f7f2ff,#f8f6ff)] px-6 py-10">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-8">
        <header className="rounded-3xl border border-violet-100 bg-white/85 px-8 py-8 shadow-sm backdrop-blur-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-500">Cover Generator</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-violet-950">Choisir un playground</h1>
          <p className="mt-3 max-w-[66ch] text-base text-violet-700">
            Ouvre la vue Events ou Shop pour designer, tester et exporter les variantes sans quitter l&apos;outil.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <Link
            to="/events-playground"
            className="group rounded-2xl border border-violet-200 bg-white px-6 py-6 no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow"
          >
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-500">Mode</p>
            <h2 className="mt-1 text-2xl font-bold text-violet-900">Events playground</h2>
            <p className="mt-2 text-sm leading-relaxed text-violet-700">Edition event covers, layout OG/card, posture mascotte, export PNG.</p>
            <span className="mt-4 inline-flex rounded-lg bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 transition group-hover:bg-violet-200">
              Ouvrir Events
            </span>
          </Link>

          <Link
            to="/shop-playground"
            className="group rounded-2xl border border-fuchsia-200 bg-white px-6 py-6 no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow"
          >
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-fuchsia-500">Mode</p>
            <h2 className="mt-1 text-2xl font-bold text-fuchsia-900">Shop playground</h2>
            <p className="mt-2 text-sm leading-relaxed text-fuchsia-700">Preset template/service/ticket, variations assets, export en structure shop.</p>
            <span className="mt-4 inline-flex rounded-lg bg-fuchsia-100 px-3 py-1 text-xs font-semibold text-fuchsia-700 transition group-hover:bg-fuchsia-200">
              Ouvrir Shop
            </span>
          </Link>
        </section>
      </div>
    </div>
  )
}
