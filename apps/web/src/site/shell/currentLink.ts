/** Un lien du menu est actif sur sa page et sur ses sous-pages (/shop couvre /shop/ticket-violet, pas /shopping). */
export const isCurrentLink = (href: string, pathname: string): boolean => {
  const path = pathname.replace(/\/+$/, '') || '/'
  return path === href || (href !== '/' && path.startsWith(`${href}/`))
}
