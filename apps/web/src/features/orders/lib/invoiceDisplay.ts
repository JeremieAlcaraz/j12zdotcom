import type { InvoiceData } from '@jeremie/domain'

export const invoiceDate = (isoDay: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(isoDay)).replace(/^1 /, '1er ')

export const invoiceAmount = (cents: number, currency: string) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(cents / 100)

/** Titre de la page : le navigateur s'en sert comme nom du fichier PDF. */
export const invoiceTitle = ({ number }: InvoiceData) => (number ? `Facture-${number}` : 'Exemple-de-facture')

type SheetSpace = {
  /** Où commence la première ligne, sur la première feuille puis sur les suivantes. */
  firstStart: number
  nextStart: number
  /** Hauteur du bloc « Payée » et du total. */
  closing: number
  /** Limite à ne pas dépasser, au-dessus du pied de page. */
  end: number
}

/** Nombre de lignes par feuille. Le total suit toujours la dernière ligne, sauf si elle est seule sur sa feuille. */
export function splitIntoSheets(rowHeights: number[], { firstStart, nextStart, closing, end }: SheetSpace): number[] {
  const counts = [0]
  let position = firstStart
  for (const height of rowHeights) {
    if (counts.at(-1)! > 0 && position + height > end) {
      counts.push(0)
      position = nextStart
    }
    counts[counts.length - 1]! += 1
    position += height
  }
  if (position + closing > end) {
    const moved = counts.at(-1)! > 1 ? 1 : 0
    counts[counts.length - 1]! -= moved
    counts.push(moved)
  }
  return counts
}
