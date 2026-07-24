export interface AtomFeedConfig {
  title: string
  subtitle?: string
  siteUrl: string
  feedPath: string
  author: {
    name: string
    uri?: string
  }
}

export interface AtomEntry {
  id: string
  title: string
  link: string
  published: string | Date
  updated: string | Date
  author?: string
  summary?: string
  categories?: string[]
}

export function generateAtomFeed(config: AtomFeedConfig, entries: AtomEntry[]): string {
  const updated = entries[0]?.updated
    ? new Date(entries[0].updated).toISOString()
    : new Date(0).toISOString()

  const entriesXml = entries
    .map(entry => {
      const published = new Date(entry.published).toISOString()
      const entryUpdated = new Date(entry.updated).toISOString()
      const categories = (entry.categories ?? [])
        .map(c => `<category term="${escapeXml(c)}" />`)
        .join('\n    ')

      return `  <entry>
    <id>${escapeXml(entry.id)}</id>
    <title>${escapeXml(entry.title)}</title>
    <link href="${escapeXml(entry.link)}" />
    <published>${published}</published>
    <updated>${entryUpdated}</updated>
    ${entry.author ? `<author><name>${escapeXml(entry.author)}</name></author>` : ''}
    ${entry.summary ? `<summary>${escapeXml(entry.summary)}</summary>` : ''}
    ${categories}
  </entry>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${escapeXml(config.siteUrl + config.feedPath)}</id>
  <title>${escapeXml(config.title)}</title>
  ${config.subtitle ? `<subtitle>${escapeXml(config.subtitle)}</subtitle>` : ''}
  <link href="${escapeXml(config.siteUrl + config.feedPath)}" rel="self" />
  <link href="${escapeXml(config.siteUrl)}" />
  <updated>${updated}</updated>
  <author>
    <name>${escapeXml(config.author.name)}</name>
    ${config.author.uri ? `<uri>${escapeXml(config.author.uri)}</uri>` : ''}
  </author>
${entriesXml}
</feed>`
}

export function createAtomResponse(xml: string): Response {
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
    },
  })
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
