/** Enregistre le PDF, sur ordinateur comme sur téléphone. */
export function savePdf(pdf: Blob, fileName: string): void {
  const url = URL.createObjectURL(pdf)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()
  // Safari lit le fichier après le clic
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
