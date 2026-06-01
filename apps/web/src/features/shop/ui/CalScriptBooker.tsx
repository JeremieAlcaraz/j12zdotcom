import { useEffect, useId } from 'react'

type CalScriptBookerProps = {
  calLink: string
  namespace?: string
  minHeight?: number
  layout?: 'month_view' | 'week_view' | 'column_view'
  className?: string
  fallbackHref?: string
  fallbackLabel?: string
  locale?: string
  onReady?: () => void
}

type CalWindow = Window & {
  Cal?: any
}

const CAL_EMBED_SCRIPT_SRC = 'https://app.cal.com/embed/embed.js'

const installCalEmbedQueue = (targetWindow: CalWindow) => {
  ;((C: any, A: string, L: string) => {
    const push = (target: any, args: any[]) => {
      target.q.push(args)
    }
    const d = C.document

    C.Cal =
      C.Cal ||
      ((...calArgs: any[]) => {
        const cal = C.Cal
        const ar = calArgs

        if (!cal.loaded) {
          cal.ns = {}
          cal.q = cal.q || []
          const script = d.createElement('script')
          script.src = A
          script.async = true
          script.dataset.calEmbed = '1'
          d.head.appendChild(script)
          cal.loaded = true
        }

        if (ar[0] === L) {
          const api: any = (...apiArgs: any[]) => {
            push(api, apiArgs)
          }
          const namespaceArg = ar[1]
          api.q = api.q || []

          if (typeof namespaceArg === 'string') {
            cal.ns[namespaceArg] = cal.ns[namespaceArg] || api
            push(cal.ns[namespaceArg], ar)
            push(cal, ['initNamespace', namespaceArg])
          } else {
            push(cal, ar)
          }
          return
        }

        push(cal, ar)
      })
  })(targetWindow, CAL_EMBED_SCRIPT_SRC, 'init')
}

export const CalScriptBooker = ({
  calLink,
  namespace = 'rdv-decouverte',
  minHeight = 720,
  layout = 'month_view',
  className,
  fallbackHref,
  fallbackLabel = 'Ouvrir l’agenda dans un nouvel onglet',
  locale = 'fr',
  onReady,
}: CalScriptBookerProps) => {
  const reactId = useId()
  const elementId = `cal-inline-${reactId.replace(/[:]/g, '')}`

  useEffect(() => {
    const w = window as CalWindow
    installCalEmbedQueue(w)

    if (!w.Cal) return

    const css = getComputedStyle(document.documentElement)
    const brandPrimary = css.getPropertyValue('--ds-primary').trim() || '#6366f1'

    w.Cal('init', namespace, { origin: 'https://app.cal.com' })
    w.Cal.ns?.[namespace]?.('inline', {
      elementOrSelector: `#${elementId}`,
      config: { layout, locale, language: locale, useSlotsViewOnSmallScreen: 'true' },
      calLink,
    })
    w.Cal.ns?.[namespace]?.('ui', {
      cssVarsPerTheme: {
        light: { 'cal-brand': brandPrimary },
        dark: { 'cal-brand': brandPrimary },
      },
      hideEventTypeDetails: true,
      locale,
      language: locale,
      layout,
    })

    window.setTimeout(() => {
      document.querySelectorAll<HTMLIFrameElement>(`#${elementId} iframe`).forEach((iframe) => {
        iframe.style.border = '0'
        iframe.style.boxShadow = 'none'
      })
    }, 500)

    onReady?.()
  }, [calLink, namespace, elementId, layout, locale, onReady])

  const wrapperClassName = ['cal-script-booker', className].filter(Boolean).join(' ')

  return (
    <div
      className={wrapperClassName}
      data-hide-custom-cursor="true"
      style={{ '--cal-booker-min-height': `${minHeight}px` } as React.CSSProperties}
    >
      <div id={elementId} style={{ width: '100%', height: 'var(--cal-booker-height)', overflow: 'auto', overscrollBehavior: 'contain' }} />
      <noscript>
        {fallbackHref ? (
          <p className="px-4 pb-4 text-center text-xs" style={{ color: 'var(--shop-text-subtle, var(--ds-text-muted))' }}>
            Si l’agenda ne s’affiche pas,{' '}
            <a href={fallbackHref} target="_blank" rel="noreferrer" className="underline underline-offset-4">
              {fallbackLabel}
            </a>
            .
          </p>
        ) : null}
      </noscript>
    </div>
  )
}

export default CalScriptBooker
