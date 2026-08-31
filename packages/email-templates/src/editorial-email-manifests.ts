import {
  editorialCampaigns,
  editorialEmailManifests,
  editorialEventCampaigns,
} from './generated/j12z-content/editorial-emails'
import type { EditorialEventEmailData } from './types'

export type EditorialEmailId = keyof typeof editorialEmailManifests
export type EditorialCampaignId =
  | keyof typeof editorialCampaigns
  | keyof typeof editorialEventCampaigns

function interpolate(value: string, firstName?: string | null): string {
  const name = firstName?.trim() ?? ''
  return value.replace(/\s*\{\{first_name\}\}/g, name ? ` ${name}` : '')
}

function resolveManifest(
  manifest: { subject: string; preview: string; blocks: readonly Record<string, unknown>[] },
  firstName?: string | null
): EditorialEventEmailData {
  return {
    subject: manifest.subject,
    preview: manifest.preview,
    blocks: manifest.blocks.map(block => {
      if (block.type === 'apology-card') {
        const apology = block as { title: string; text: string; note?: string }
        return {
          ...block,
          title: interpolate(apology.title, firstName),
          text: interpolate(apology.text, firstName),
          note: apology.note ? interpolate(apology.note, firstName) : undefined,
        }
      }
      if (block.type === 'signature') {
        const signature = block as { lines: readonly string[] }
        return { ...block, lines: signature.lines.map(line => interpolate(line, firstName)) }
      }
      if ('text' in block && typeof block.text === 'string') {
        return { ...block, text: interpolate(block.text, firstName) }
      }
      return { ...block }
    }) as EditorialEventEmailData['blocks'],
  }
}

function getEventManifest(editorialId: string) {
  const manifest = editorialEmailManifests[editorialId as EditorialEmailId]
  if (!manifest) throw new Error(`[email/editorial] Unknown editorialId: ${editorialId}`)
  return manifest
}

export function getEditorialCampaignDefinition(campaignId: string) {
  const audienceCampaign = editorialCampaigns[campaignId as keyof typeof editorialCampaigns]
  if (audienceCampaign) return audienceCampaign
  const eventCampaign = editorialEventCampaigns[campaignId as keyof typeof editorialEventCampaigns]
  const eventManifest = editorialEmailManifests[campaignId as keyof typeof editorialEmailManifests]
  if (eventCampaign && eventManifest) return { ...eventCampaign, manifest: eventManifest }
  throw new Error(`[email/editorial] Unknown campaignId: ${campaignId}`)
}

export function getEditorialEventSlug(editorialId: string): string {
  return getEventManifest(editorialId).eventSlug
}

export function resolveEditorialEventEmail(
  editorialId: string,
  firstName?: string | null
): EditorialEventEmailData {
  return resolveManifest(getEventManifest(editorialId), firstName)
}

export function resolveEditorialCampaignEmail(
  campaignId: string,
  firstName?: string | null
): EditorialEventEmailData {
  return resolveManifest(getEditorialCampaignDefinition(campaignId).manifest, firstName)
}
