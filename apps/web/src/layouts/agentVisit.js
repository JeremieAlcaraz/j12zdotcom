;(() => {
  try {
    const url = new URL(location.href)
    if (url.searchParams.get('agent') === '1') {
      document.cookie = 'j12z-agent=1; path=/; max-age=31536000; samesite=lax'
      url.searchParams.delete('agent')
      history.replaceState(history.state, '', url)
    }
    if (/(?:^|; )j12z-agent=1(?:;|$)/.test(document.cookie)) {
      localStorage.setItem('catAnimationSeen', 'true')
    }
  } catch {
    // Stockage indisponible : l'animation se joue
  }
})()
