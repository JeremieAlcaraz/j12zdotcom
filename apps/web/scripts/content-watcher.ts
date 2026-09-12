/**
 * content-watcher
 *
 * Surveille les fichiers markdown de contenu et déclenche sync:content
 * automatiquement à chaque changement.
 *
 * Comportement :
 * - watch apps/web/src/content/**\/*.md (events, articles, offres...)
 * - debounce 1500ms (évite les double-saves d'éditeur)
 * - lock anti-concurrence (pas deux sync en parallèle)
 * - logs clairs avec timestamp
 *
 * Usage :
 *   pnpm --filter @jeremie/web watch:content
 */

import chokidar from 'chokidar'
import { execSync } from 'node:child_process'
import { join } from 'node:path'

// ── Config ──────────────────────────────────────────────────────────────────
const CONTENT_DIR = join(import.meta.dirname, '../src/content')
const DEBOUNCE_MS = Number(process.env.CONTENT_WATCHER_DEBOUNCE_MS ?? 1500)
const DRY_RUN = process.env.CONTENT_WATCHER_DRY_RUN === 'true'

// ── State ───────────────────────────────────────────────────────────────────
let debounceTimer: ReturnType<typeof setTimeout> | null = null
let syncRunning = false
let pendingAfterSync = false
let changedFiles: string[] = []
let watcher: ReturnType<typeof chokidar.watch> | null = null

// ── Utils ───────────────────────────────────────────────────────────────────
function log(msg: string) {
  console.log(`[content-watcher] ${new Date().toISOString().slice(11, 19)} ${msg}`)
}

// ── Sync ─────────────────────────────────────────────────────────────────────
async function runSync(files: string[]) {
  if (syncRunning) {
    // Un sync tourne déjà → on mémorise qu'il faudra relancer après
    log(`sync already running, will re-run after (triggered by: ${files.join(', ')})`)
    pendingAfterSync = true
    return
  }

  syncRunning = true
  const start = Date.now()

  log(`▶ sync triggered by: ${files.join(', ')}`)

  if (DRY_RUN) {
    log('dry-run mode — skipping actual sync')
    syncRunning = false
    return
  }

  try {
    log('running: pnpm --filter @jeremie/web sync:content')
    execSync('pnpm --filter @jeremie/web sync:content', {
      cwd: join(import.meta.dirname, '../../../..'),
      stdio: 'inherit',
      env: {
        ...process.env,
      },
    })
    log(`✅ done in ${((Date.now() - start) / 1000).toFixed(1)}s`)
  } catch (err) {
    log(`❌ sync failed: ${err instanceof Error ? err.message : String(err)}`)
    log('exiting so the runtime supervisor can restart the watcher')
    syncRunning = false
    await watcher?.close()
    process.exit(1)
  }

  syncRunning = false
  // Si un changement est arrivé pendant le sync, on relance une fois
  if (pendingAfterSync) {
    pendingAfterSync = false
    log('re-running sync for pending changes...')
    await runSync(['(pending changes)'])
  }
}

// ── Debounce ─────────────────────────────────────────────────────────────────
function scheduleSync(file: string) {
  changedFiles.push(file)

  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  debounceTimer = setTimeout(async () => {
    const files = [...changedFiles]
    changedFiles = []
    debounceTimer = null
    await runSync(files)
  }, DEBOUNCE_MS)
}

// ── Watcher ──────────────────────────────────────────────────────────────────
log(`starting — watching ${CONTENT_DIR} (*.md)`)
log(`debounce: ${DEBOUNCE_MS}ms | dry-run: ${DRY_RUN}`)

// chokidar v4/v5: plus de support glob — on watch le dossier, on filtre .md
watcher = chokidar.watch(CONTENT_DIR, {
  ignoreInitial: true,
  persistent: true,
  awaitWriteFinish: {
    stabilityThreshold: 300,
    pollInterval: 100,
  },
})

const isMd = (f: string) => f.endsWith('.md')

watcher
  .on('add', file => {
    if (!isMd(file)) return
    log(`➕ added: ${file}`)
    scheduleSync(file)
  })
  .on('change', file => {
    if (!isMd(file)) return
    log(`✏️  changed: ${file}`)
    scheduleSync(file)
  })
  .on('unlink', file => {
    if (!isMd(file)) return
    log(`🗑️  deleted: ${file}`)
    scheduleSync(file)
  })
  .on('error', err => {
    log(`❌ watcher error: ${err}`)
  })
  .on('ready', () => {
    log('✅ ready — watching for .md file changes...')
  })

// ── Graceful shutdown ─────────────────────────────────────────────────────────
process.on('SIGINT', () => {
  log('shutting down...')
  watcher.close().then(() => process.exit(0))
})

process.on('SIGTERM', () => {
  log('shutting down...')
  watcher.close().then(() => process.exit(0))
})
