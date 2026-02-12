import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = resolve(fileURLToPath(new URL('.', import.meta.url)))
const rootDir = resolve(__dirname, '..')
const srcDir = resolve(rootDir, 'src')

const tokens = JSON.parse(readFileSync(resolve(srcDir, 'tokens.json'), 'utf8'))

const INDENT = '  '
const quote = "'"

function toVars(map) {
  return Object.entries(map).map(([key, value]) => `${INDENT}--${key}: ${value};`)
}

function write(relPath, content) {
  writeFileSync(resolve(srcDir, relPath), `${content.trim()}\n`, 'utf8')
}

function buildBaseTokensCss() {
  const vars = toVars(tokens.global)
  return `:root {\n${vars.join('\n')}\n}`
}

function buildThemeCss(mode) {
  const themeName = tokens.meta.themes[mode]
  const theme = tokens.themes[mode]
  const selector = `:root[${tokens.meta.themeAttribute}=${quote}${themeName}${quote}],\n[${tokens.meta.themeAttribute}=${quote}${themeName}${quote}]`
  const themeLines = [
    `${INDENT}color-scheme: ${theme['color-scheme']};`,
    ...toVars(theme.colors)
  ]
  return `${selector} {\n${themeLines.join('\n')}\n}`
}

function buildTypographyCss() {
  const darkThemeName = tokens.meta.themes.dark
  const typo = tokens.typography
  return `@font-face {
  font-family: 'Nunito';
  src: url('./fonts/nunito.woff2') format('woff2');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: 'Excalidraw';
  src: url('./fonts/excalidraw.woff2') format('woff2');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

:root {
  --font-family-sans: ${typo['font-family-sans']};
  --font-family-heading: ${typo['font-family-heading']};
  --font-family-illustration: ${typo['font-family-illustration']};
  --text-foreground: ${typo['text-foreground'].light};
  --text-muted: ${typo['text-muted'].light};
}

:root[${tokens.meta.themeAttribute}='${darkThemeName}'],
[${tokens.meta.themeAttribute}='${darkThemeName}'] {
  --text-foreground: ${typo['text-foreground'].dark};
  --text-muted: ${typo['text-muted'].dark};
}

.font-sans {
  font-family: var(--font-family-sans);
}

.font-heading {
  font-family: var(--font-family-heading);
}

.font-illustration {
  font-family: var(--font-family-illustration);
}

.text-foreground\\/80 {
  color: color-mix(in oklab, var(--text-foreground) 80%, transparent);
}

.text-foreground\\/70 {
  color: color-mix(in oklab, var(--text-foreground) 70%, transparent);
}

.text-muted-foreground {
  color: var(--text-muted);
}

body {
  font-family: var(--font-family-sans);
}`
}

write('tokens.css', buildBaseTokensCss())
write('themes/light.css', buildThemeCss('light'))
write('themes/dark.css', buildThemeCss('dark'))
write('typography.css', buildTypographyCss())

console.log('Generated CSS from src/tokens.json')
