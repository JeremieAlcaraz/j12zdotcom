import { editorialEmailManifests } from "./generated/j12z-content/editorial-emails"
import type { EditorialEventEmailData } from "./types"

export type EditorialEmailId = keyof typeof editorialEmailManifests

function interpolate(value: string, firstName?: string | null): string {
  const name = firstName?.trim() ?? ""
  return value.replace(/\s*\{\{first_name\}\}/g, name ? ` ${name}` : "")
}

function getManifest(editorialId: string) {
  const manifest = editorialEmailManifests[editorialId as EditorialEmailId]
  if (!manifest) throw new Error(`[email/editorial] Unknown editorialId: ${editorialId}`)
  return manifest
}

export function getEditorialEventSlug(editorialId: string): string {
  return getManifest(editorialId).eventSlug
}

export function resolveEditorialEventEmail(editorialId: string, firstName?: string | null): EditorialEventEmailData {
  const manifest = getManifest(editorialId)
  return {
    subject: manifest.subject,
    preview: manifest.preview,
    blocks: manifest.blocks.map(block => {
      if (block.type === "apology-card") return { ...block, title: interpolate(block.title, firstName), text: interpolate(block.text, firstName), note: block.note ? interpolate(block.note, firstName) : undefined }
      if (block.type === "signature") return { ...block, lines: block.lines.map(line => interpolate(line, firstName)) }
      if ("text" in block) return { ...block, text: interpolate(block.text, firstName) }
      return { ...block }
    }) as EditorialEventEmailData["blocks"],
  }
}
