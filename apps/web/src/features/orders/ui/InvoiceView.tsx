import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { InvoiceData, InvoiceLine } from '@jeremie/domain'

import AccountPage from '@features/auth/ui/AccountPage'
import { getMyInvoice, readExample, type InvoiceProblem } from '../api/myOrders'
import { invoiceTitle, splitIntoSheets } from '../lib/invoiceDisplay'
import InvoiceProblemText from './InvoiceProblemText'
import InvoiceSheet from './InvoiceSheet'
import './invoice.css'

const FONTS = ['900 52px Zain', '26px Excalidraw', '400 15px "Nunito Variable"', '800 15px "Nunito Variable"']
/** Espace gardé entre le contenu et le pied de page. */
const FOOTER_GAP = 16

const height = (element: Element) => element.getBoundingClientRect().height

/** Mesure une feuille A4 qui contient tout, puis répartit les lignes. */
function measureSheets(sheet: HTMLElement, lines: InvoiceLine[]): InvoiceLine[][] {
  const find = (selector: string) => sheet.querySelector<HTMLElement>(selector)!
  const top = sheet.getBoundingClientRect().top
  const rows = [...sheet.querySelectorAll('tbody tr')]
  const closing = find('.invoice-sheet__closing')
  const firstStart = rows[0]!.getBoundingClientRect().top - top
  const counts = splitIntoSheets(rows.map(height), {
    firstStart,
    // Sur les feuilles suivantes, seuls la marge du haut et les titres des colonnes précèdent les lignes.
    nextStart: parseFloat(getComputedStyle(find('table')).marginTop) + parseFloat(getComputedStyle(sheet).getPropertyValue('--sheet-next-top')) + height(find('thead')),
    closing: height(closing) + parseFloat(getComputedStyle(closing).marginTop),
    end: parseFloat(getComputedStyle(sheet).minHeight) - height(find('.invoice-sheet__footer')) - FOOTER_GAP,
  })
  let start = 0
  return counts.map(count => lines.slice(start, (start += count)))
}

function InvoiceDocument({ invoice }: { invoice: InvoiceData }) {
  const measureRef = useRef<HTMLDivElement>(null)
  const pagesRef = useRef<HTMLDivElement>(null)
  const [hasFonts, setHasFonts] = useState(false)
  const [sheets, setSheets] = useState<InvoiceLine[][] | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    document.title = invoiceTitle(invoice)
    void Promise.allSettled(FONTS.map(font => document.fonts.load(font))).then(() => setHasFonts(true))
  }, [invoice])

  useLayoutEffect(() => {
    const sheet = measureRef.current?.querySelector<HTMLElement>('.invoice-sheet')
    if (hasFonts && sheet) setSheets(measureSheets(sheet, invoice.lines))
  }, [hasFonts, invoice])

  // Le bouton attend les dessins : sinon, ils pourraient manquer dans le PDF.
  useEffect(() => {
    if (!sheets) return
    const images = [...pagesRef.current!.querySelectorAll('img')]
    void Promise.allSettled(images.map(image => image.decode())).then(() => setIsReady(true))
  }, [sheets])

  return (
    <div className="soft-wrap invoice">
      <div className="invoice__bar">
        <a className="soft-link" href="/auth/orders">Mes commandes</a>
        <div>
          <button type="button" className="soft-button" disabled={!isReady} onClick={() => window.print()}>
            {isReady ? 'Enregistrer en PDF' : 'Je prépare ta facture…'}
          </button>
          <p>Dans la fenêtre d’impression, choisis «&nbsp;Enregistrer en PDF&nbsp;».</p>
        </div>
      </div>
      {sheets ? (
        <div className="invoice-pages" ref={pagesRef}>
          {sheets.map((lines, index) => (
            <InvoiceSheet key={index} invoice={invoice} lines={lines} page={index + 1} pageCount={sheets.length} />
          ))}
        </div>
      ) : (
        <div className="invoice-measure" ref={measureRef} aria-hidden="true">
          <InvoiceSheet invoice={invoice} lines={invoice.lines} page={1} pageCount={1} />
        </div>
      )}
    </div>
  )
}

function MyInvoice({ orderRef }: { orderRef: string }) {
  const [invoice, setInvoice] = useState<InvoiceData | null>(null)
  const [problem, setProblem] = useState<InvoiceProblem | 'to_create' | null>(null)

  useEffect(() => {
    let mounted = true
    void getMyInvoice(orderRef).then(result => {
      if (!mounted) return
      if (result.status === 'problem') return setProblem(result.problem)
      const loaded = result.status === 'ready' ? result.invoice : readExample(orderRef)
      if (loaded) setInvoice(loaded)
      else setProblem('to_create')
    })
    return () => { mounted = false }
  }, [orderRef])

  if (invoice) return <InvoiceDocument invoice={invoice} />
  return (
    <div className="soft-wrap account-section">
      {problem === null && <p role="status">Je cherche ta facture…</p>}
      {problem === 'to_create' && <p role="status">Rien à montrer ici pour le moment. Tout part de <a className="soft-link" href="/auth/orders">tes commandes</a>.</p>}
      {problem && problem !== 'to_create' && <InvoiceProblemText problem={problem} />}
    </div>
  )
}

export default function InvoiceView({ orderRef }: { orderRef: string }) {
  return <AccountPage><MyInvoice orderRef={orderRef} /></AccountPage>
}
