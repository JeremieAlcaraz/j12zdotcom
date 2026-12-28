import type { InvoiceData, InvoiceLine } from '@jeremie/domain'

import { invoiceAmount, invoiceDate } from '../lib/invoiceDisplay'
import './invoice.css'

// Le dessin de la facture. Tout ce qui change d'une facture à l'autre vient de InvoiceData.

interface InvoiceSheetProps {
  invoice: InvoiceData
  /** Les achats de cette feuille. */
  lines: InvoiceLine[]
  page: number
  pageCount: number
}

const Missing = () => <span className="invoice-sheet__missing">à compléter</span>

function Heading({ invoice }: { invoice: InvoiceData }) {
  const { seller, customer } = invoice
  return (
    <>
      <header className="invoice-sheet__top">
        <div>
          <p className="invoice-sheet__brand"><img src="/covers/pages/logo-jeremie.svg" alt="" />Jeremie Alcaraz</p>
          <p>Productivité douce, avec Notion et l’IA</p>
        </div>
        <div className="invoice-sheet__name">
          <h1>Facture</h1>
          <p>{invoice.number ? `N° ${invoice.number}` : 'Exemple, sans valeur'}</p>
        </div>
      </header>
      <div className="invoice-sheet__parties">
        <section>
          <h2>De la part de</h2>
          <p><strong>{seller.name ?? <Missing />}</strong></p>
          {seller.address ? seller.address.map(part => <p key={part}>{part}</p>) : <p><Missing /></p>}
          <p>SIRET {seller.siret ?? <Missing />}</p>
          <p>{seller.website}</p>
        </section>
        <section>
          <h2>Pour</h2>
          <p><strong>{customer.name}</strong></p>
          <p>{customer.address}</p>
          <p>{customer.postalCode} {customer.city}</p>
          <p>{customer.email}</p>
        </section>
      </div>
      <dl className="invoice-sheet__dates">
        <div><dt>Facture du</dt><dd>{invoiceDate(invoice.issuedOn)}</dd></div>
        <div><dt>Achat du</dt><dd>{invoiceDate(invoice.purchasedOn)}</dd></div>
        <div><dt>Règlement</dt><dd>{invoice.paymentMethod}, le {invoiceDate(invoice.paidOn)}</dd></div>
      </dl>
    </>
  )
}

export default function InvoiceSheet({ invoice, lines, page, pageCount }: InvoiceSheetProps) {
  const amount = (cents: number) => invoiceAmount(cents, invoice.currency)

  return (
    <article className="invoice-sheet" aria-label={`Page ${page} sur ${pageCount}`}>
      {!invoice.number && <span className="invoice-sheet__example" aria-hidden="true">Exemple</span>}
      {page === 1 && <Heading invoice={invoice} />}
      {lines.length > 0 && (
        <table>
          <thead>
            <tr><th scope="col">Ton achat</th><th scope="col">Quantité</th><th scope="col">Prix unitaire</th><th scope="col">Total</th></tr>
          </thead>
          <tbody>
            {lines.map((line, index) => (
              <tr key={index}>
                <td><strong>{line.label}</strong>{line.detail}</td>
                <td data-label="Quantité">{line.quantity}</td>
                <td data-label="Prix unitaire">{amount(line.unitPriceCents)}</td>
                <td data-label="Total">{amount(line.quantity * line.unitPriceCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {page === pageCount && (
        <div className="invoice-sheet__closing">
          <span className="invoice-sheet__stamp">Payée</span>
          <dl>
            <div><dt>Total hors taxes</dt><dd>{amount(invoice.totalCents)}</dd></div>
            <div><dt>Total payé</dt><dd>{amount(invoice.totalCents)}</dd></div>
          </dl>
        </div>
      )}
      <footer className="invoice-sheet__footer">
        <div>
          <p>{invoice.vatNote}.</p>
          <p>Une question ? {invoice.seller.email}</p>
          <p>Merci pour ta confiance. Page {page}/{pageCount}</p>
        </div>
        <img src="/covers/pages/sac-chat.svg" alt="" />
      </footer>
    </article>
  )
}
