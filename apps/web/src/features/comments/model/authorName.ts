/** Un compte peut n'avoir aucun nom, ou un nom vide. */
export function getAuthorName(name: string | null): string {
  return name?.trim() || 'Anonyme'
}
