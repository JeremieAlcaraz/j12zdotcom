import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import React from 'react'
import TelegramEventsChannelCta from './TelegramEventsChannelCta.tsx'

const url = 'https://t.me/jeremie_events'
const render = props => renderToStaticMarkup(React.createElement(TelegramEventsChannelCta, props))

describe('TelegramEventsChannelCta', () => {
  it('renders nothing without a channel URL', () => {
    expect(render({ channelUrl: null })).toBe('')
    expect(render({ channelUrl: '' })).toBe('')
  })

  it('renders a safe outbound Telegram link', () => {
    const html = render({ channelUrl: url })

    expect(html).toContain(`href="${url}"`)
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('Rejoins le canal Telegram')
    expect(html).toContain('J’y partagerai les rappels')
    expect(html).not.toContain('Optionnel')
  })

  it('supports compact and minimal variants', () => {
    const compact = render({ channelUrl: url, variant: 'compact' })
    const minimal = render({ channelUrl: url, variant: 'minimal' })

    expect(compact).toContain('Rappels, ressources et prochaines dates')
    expect(minimal).toContain('Rejoindre Telegram')
    expect(minimal).not.toContain('Optionnel')
  })
})
