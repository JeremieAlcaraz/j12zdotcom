import { createServer } from 'node:net'

export type Mail = { to: string; subject: string; body: string }

const decodeQuoted = (text: string) => Buffer.from(
  text.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16))), 'latin1',
).toString('utf8')

/** Serveur SMTP minimal : garde les mails en mémoire et n'en transmet aucun. */
export async function startMailbox() {
  const mails: Mail[] = []
  const server = createServer(socket => {
    let buffer = ''
    let to = ''
    let isData = false
    socket.setEncoding('latin1')
    socket.on('error', () => undefined)
    socket.write('220 parcours\r\n')
    socket.on('data', chunk => {
      buffer += chunk
      for (;;) {
        const separator = isData ? '\r\n.\r\n' : '\r\n'
        const end = buffer.indexOf(separator)
        if (end < 0) return
        const part = buffer.slice(0, end)
        buffer = buffer.slice(end + separator.length)
        if (isData) {
          const raw = part.replace(/^\.\./gm, '.')
          const subject = raw.match(/^Subject: (.*(?:\r\n[ \t].*)*)/mi)?.[1] ?? ''
          mails.push({ to, subject, body: decodeQuoted(raw) })
          isData = false
          socket.write('250 ok\r\n')
          continue
        }
        const verb = part.slice(0, 4).toUpperCase()
        if (verb === 'RCPT') to = part.match(/<(.+)>/)?.[1]?.toLowerCase() ?? ''
        if (verb === 'DATA') isData = true
        socket.write(verb === 'DATA' ? '354 go\r\n' : verb === 'QUIT' ? '221 bye\r\n' : '250 ok\r\n')
        if (verb === 'QUIT') socket.end()
      }
    })
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  return { port: (server.address() as { port: number }).port, mails, stop: () => server.close() }
}
