// ==========================================
// CONSTANTES ET UTILITAIRES
// ==========================================

import { keyboardShortcuts } from '@shared/utils/keyboardShortcuts'

const THEME_STORAGE_KEY = 'theme'

export type Theme = 'morning' | 'afternoon' | 'night'

const THEMES: Theme[] = ['morning', 'afternoon', 'night']

// Icône à afficher selon le thème
const THEME_ICON: Record<Theme, 'sun' | 'moon'> = {
  morning:   'sun',
  afternoon: 'sun',
  night:     'moon',
}

// RETOURNE le thème actif (depuis data-theme sur <html>)
export const currentTheme = (): Theme => {
  const t = document.documentElement.getAttribute('data-theme') as Theme
  return THEMES.includes(t) ? t : 'afternoon'
}

// ==========================================
// MISE À JOUR DU THÈME
// ==========================================

export const applyTheme = (theme: Theme) => {
  document.documentElement.setAttribute('data-theme', theme)

  // Icônes soleil / lune
  const sunIcon  = document.getElementById('sun-icon')
  const moonIcon = document.getElementById('moon-icon')
  if (sunIcon && moonIcon) {
    const showMoon = THEME_ICON[theme] === 'moon'
    sunIcon.style.display  = showMoon ? 'none' : 'inline-block'
    moonIcon.style.display = showMoon ? 'inline-block' : 'none'
  }

  // Logo principal
  const mainLogo = document.getElementById('main-logo') as HTMLImageElement | null
  if (mainLogo) {
    const lightSrc = mainLogo.dataset.logoLight
    const darkSrc  = mainLogo.dataset.logoDark
    if (lightSrc && darkSrc) {
      mainLogo.src = theme === 'night' ? darkSrc : lightSrc
    }
  }

  // Dropdown indicateur
  const dropdown = document.getElementById('theme-dropdown') as HTMLSelectElement | null
  if (dropdown) dropdown.value = theme
}

// ==========================================
// SÉLECTEUR PUBLIC (utilisé par le dropdown)
// ==========================================

export const setTheme = (theme: Theme, event?: MouseEvent) => {
  const isAppearanceTransition =
    // @ts-expect-error: API View Transitions expérimentale
    document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const commit = () => {
    applyTheme(theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }

  if (!isAppearanceTransition) {
    commit()
    return
  }

  const x = event?.clientX ?? window.innerWidth / 2
  const y = event?.clientY ?? window.innerHeight / 2
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  const style = document.createElement('style')
  style.id = 'magical-theme-transition'
  style.textContent = `
    ::view-transition-old(root),
    ::view-transition-new(root) {
      animation: none !important;
      mix-blend-mode: normal !important;
    }
  `
  document.head.appendChild(style)

  const transition = document.startViewTransition(commit)

  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 600, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
    )
    transition.finished.then(() => {
      document.getElementById('magical-theme-transition')?.remove()
    })
  })
}

// ==========================================
// TOGGLE — cycle morning → afternoon → night → morning
// ==========================================

export const toggleTheme = (event?: MouseEvent | KeyboardEvent) => {
  const idx  = THEMES.indexOf(currentTheme())
  const next = THEMES[(idx + 1) % THEMES.length]
  setTheme(next, event instanceof MouseEvent ? event : undefined)
}

// ==========================================
// INITIALISATION
// ==========================================

function initThemeButton() {
  const themeButton = document.getElementById('theme-toggle')
  if (themeButton) {
    themeButton.removeEventListener('click', toggleTheme)
    themeButton.addEventListener('click', toggleTheme)
  }

  // Sync icônes avec le thème persisté
  const saved = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null
  if (saved && THEMES.includes(saved)) {
    applyTheme(saved)
  } else {
    applyTheme(currentTheme())
  }
}

const initWithDelay = () => setTimeout(initThemeButton, 10)

document.addEventListener('DOMContentLoaded', initWithDelay)
document.addEventListener('astro:after-swap', initWithDelay)
document.addEventListener('astro:page-load', initWithDelay)

if (document.readyState !== 'loading') {
  initThemeButton()
}

// ==========================================
// RACCOURCI CLAVIER — Cmd+Shift+L
// ==========================================

keyboardShortcuts.register({
  key: 'l',
  meta: true,
  shift: true,
  context: 'global',
  handler: () => toggleTheme(),
  description: 'Cycle themes: morning → afternoon → night',
})
