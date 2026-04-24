import { Link } from 'react-router-dom'

type PlaygroundMode = 'events' | 'shop'

type PlaygroundNavbarProps = {
  mode: PlaygroundMode
  onExport?: () => void
  exportLabel?: string
  demoHref: string
}

const pillBase =
  'inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-semibold leading-none no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300/80'

export function PlaygroundNavbar({ mode, onExport, exportLabel = 'Exporter', demoHref }: PlaygroundNavbarProps) {
  const isEvents = mode === 'events'

  return (
    <header className="sticky top-0 z-20 border-b border-violet-100/90 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1480px] items-center gap-5 px-6 py-4">
        <Link to="/" className="flex items-center gap-3 no-underline">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-lg">🎨</span>
          <span className="text-xl font-bold tracking-tight text-violet-900">Cover Generator</span>
        </Link>

        <nav className="ml-2 flex items-center gap-1.5 rounded-xl border border-violet-100 bg-violet-50/70 p-1.5">
          <Link
            to="/events-playground"
            aria-current={isEvents ? 'page' : undefined}
            className={`${pillBase} ${isEvents ? 'bg-violet-600 text-white shadow-sm' : 'text-violet-700 hover:bg-violet-100'}`}
          >
            Events
          </Link>
          <Link
            to="/shop-playground"
            aria-current={!isEvents ? 'page' : undefined}
            className={`${pillBase} ${!isEvents ? 'bg-fuchsia-600 text-white shadow-sm' : 'text-fuchsia-700 hover:bg-fuchsia-100'}`}
          >
            Shop
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <Link
            to={demoHref}
            className={`${pillBase} border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50`}
          >
            Voir démo
          </Link>
          <button
            type="button"
            onClick={onExport}
            className={`${pillBase} bg-fuchsia-600 text-white hover:bg-fuchsia-700 disabled:cursor-not-allowed disabled:bg-zinc-400`}
          >
            {exportLabel}
          </button>
        </div>
      </div>
    </header>
  )
}
