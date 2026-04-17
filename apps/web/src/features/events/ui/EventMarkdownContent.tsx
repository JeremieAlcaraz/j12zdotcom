import React from 'react'

type Block =
  | { type: 'h2'; text: string }
  | { type: 'hr' }
  | { type: 'ul'; items: string[] }
  | { type: 'p'; text: string }

function normalizeMarkdown(markdown: string): string {
  return markdown.replace(/\r\n?/g, '\n').trim()
}

function parseBlocks(markdown: string): Block[] {
  const lines = normalizeMarkdown(markdown).split('\n')
  const blocks: Block[] = []

  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()

    if (!line) {
      i++
      continue
    }

    if (line === '---') {
      blocks.push({ type: 'hr' })
      i++
      continue
    }

    if (line.startsWith('## ')) {
      blocks.push({ type: 'h2', text: line.slice(3).trim() })
      i++
      continue
    }

    if (line.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length) {
        const bulletLine = lines[i].trim()
        if (!bulletLine.startsWith('- ')) break
        items.push(bulletLine.slice(2).trim())
        i++
      }
      if (items.length > 0) blocks.push({ type: 'ul', items })
      continue
    }

    const paragraphLines: string[] = []
    while (i < lines.length) {
      const current = lines[i].trim()
      if (!current || current === '---' || current.startsWith('## ') || current.startsWith('- ')) {
        break
      }
      paragraphLines.push(current)
      i++
    }

    if (paragraphLines.length > 0) {
      blocks.push({ type: 'p', text: paragraphLines.join(' ') })
    }
  }

  return blocks
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

export default function EventMarkdownContent({ markdown }: { markdown: string }) {
  const blocks = parseBlocks(markdown)

  return (
    <div className="event-markdown-content space-y-4" style={{ color: 'var(--card-text-muted)' }}>
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h3 key={index} className="text-xl font-bold font-display pt-2" style={{ color: 'var(--var(--ds-text))' }}>
              {renderInlineBold(block.text)}
            </h3>
          )
        }

        if (block.type === 'hr') {
          return <hr key={index} className="my-6 border-0 h-px" style={{ backgroundColor: 'var(--card-border)' }} />
        }

        if (block.type === 'ul') {
          return (
            <ul key={index} className="list-disc pl-6 space-y-2">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{renderInlineBold(item)}</li>
              ))}
            </ul>
          )
        }

        return (
          <p key={index} className="leading-relaxed">
            {renderInlineBold(block.text)}
          </p>
        )
      })}
    </div>
  )
}
