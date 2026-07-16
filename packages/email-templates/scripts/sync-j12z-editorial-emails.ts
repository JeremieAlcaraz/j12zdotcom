import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const sourceRoot = resolve(process.env.J12Z_EDITORIAL_EMAIL_EXPORT_DIR ?? join(homedir(), "c/j12zcontent/exports/j12zdotcom/internal"))
const indexPath = join(sourceRoot, "index.json")
const outputPath = resolve(dirname(fileURLToPath(import.meta.url)), "../src/generated/j12z-content/editorial-emails.ts")
const allowedTypes = new Set(["image", "apology-card", "heading", "paragraph", "resources", "cta", "event-card", "signature"])

type Manifest = { id: string; eventSlug: string; exportApproved: boolean; subject: string; preview: string; blocks: Array<Record<string, unknown>> }
type Index = { schemaVersion: string; emails: Array<{ id: string; file: string }> }

function fail(message: string): never { throw new Error(`[sync:editorial-emails] ${message}`) }
function https(value: unknown): boolean { try { return typeof value === "string" && new URL(value).protocol === "https:" } catch { return false } }
function validate(manifest: Manifest): void {
  if (!manifest.id || !manifest.eventSlug || !manifest.exportApproved || !manifest.subject || !manifest.preview || !Array.isArray(manifest.blocks)) fail(`invalid manifest ${manifest.id || "unknown"}`)
  for (const block of manifest.blocks) {
    if (!allowedTypes.has(String(block.type))) fail(`unknown block type ${String(block.type)}`)
    if (block.type === "image" && (!https(block.src) || !https(block.url) || !block.alt)) fail("invalid image block")
    if (block.type === "apology-card" && (block.variant !== "plain-centered" || !https(block.src) || !block.alt || !block.title || !block.text || !block.detail)) fail("invalid apology card")
    if (block.type === "signature" && !Array.isArray(block.lines)) fail("invalid signature block")
    if ((block.type === "cta" || block.type === "event-card") && !https(block.url)) fail(`invalid ${String(block.type)} URL`)
    if (block.type === "event-card" && (!https(block.imageUrl) || !block.imageAlt)) fail("invalid event card image")
    if (block.type === "resources" && (!Array.isArray(block.items) || block.items.some(item => !item || typeof item !== "object" || !https((item as Record<string, unknown>).url)))) fail("invalid resources block")
  }
}

if (!existsSync(indexPath)) fail(`missing ${indexPath}`)
const index = JSON.parse(readFileSync(indexPath, "utf8")) as Index
if (index.schemaVersion !== "1.0.0-internal-email" || !Array.isArray(index.emails)) fail("unsupported index")
const registry: Record<string, Manifest> = {}
for (const item of index.emails) {
  if (!/^[a-z0-9-]+$/.test(item.id) || item.file !== `emails/${item.id}.json`) fail(`unsafe index item ${item.id}`)
  const record = JSON.parse(readFileSync(join(sourceRoot, item.file), "utf8")) as { id: string; manifest: Manifest }
  if (record.id !== item.id || record.manifest.id !== item.id) fail(`ID mismatch for ${item.id}`)
  validate(record.manifest)
  registry[item.id] = record.manifest
}
mkdirSync(dirname(outputPath), { recursive: true })
rmSync(outputPath, { force: true })
writeFileSync(outputPath, `// Generated from j12zcontent internal email export. Do not edit.\nexport const editorialEmailManifests = ${JSON.stringify(registry, null, 2)} as const\n`)
console.log(`[sync:editorial-emails] wrote ${Object.keys(registry).length} manifest(s) to ${outputPath}`)
