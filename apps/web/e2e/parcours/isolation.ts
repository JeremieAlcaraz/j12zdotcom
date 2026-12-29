import { existsSync, readFileSync } from 'node:fs'

/** Clés inventées pour le faux Stripe local. Stripe les refuserait. */
export const LOCAL_STRIPE_KEY = 'sk_test_local_parcours'
export const LOCAL_WEBHOOK_SECRET = 'whsec_local_parcours'
export const LOCAL_DATABASE = 'parcours_jetable'

/** Refuse de démarrer si un réglage pourrait toucher une vraie base, un vrai mail ou le vrai Stripe. */
export function assertIsolated(env: Record<string, string>, databasePort: number): void {
  const refuse = (reason: string) => { throw new Error(`Parcours refusé : ${reason}`) }

  if (env.DATABASE_URL !== `ws://127.0.0.1:${databasePort}/rpc` || env.DATABASE_NAME !== LOCAL_DATABASE || env.DATABASE_NAMESPACE !== LOCAL_DATABASE) {
    refuse('la base n’est pas la base jetable')
  }
  const canSendRealMail = ['SMTP_USER', 'SMTP_PASS', 'RESEND_API_KEY', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'].some(name => env[name])
  if (env.EMAIL_PROVIDER !== 'maildev' || env.EMAIL_TRANSPORT !== 'smtp' || env.SMTP_HOST !== '127.0.0.1' || canSendRealMail) {
    refuse('un vrai mail pourrait partir')
  }
  const stripe = Object.entries(env).filter(([name]) => name.includes('STRIPE_') && !name.startsWith('PARCOURS_'))
  if (!stripe.length || stripe.some(([, value]) => value !== LOCAL_STRIPE_KEY && value !== LOCAL_WEBHOOK_SECRET)) {
    refuse('une clé Stripe n’est pas celle du faux Stripe local')
  }
}

/** Interdit au processus toute connexion hors de cette machine, au niveau de macOS. */
const PROFILE = '(version 1)(allow default)(deny network-outbound (remote ip "*:*"))(allow network-outbound (remote ip "localhost:*"))'
const isLinux = process.platform === 'linux'
/** Sous Linux, tout l'essai est déjà lancé dans un espace sans réseau, dont chaque programme hérite. */
export const offline = (command: string[]) => (isLinux ? command : ['/usr/bin/sandbox-exec', '-p', PROFILE, ...command])

/** `code` est nul quand la commande n'a pas pu être lancée. */
type Result = { code: number | null; error: string }
/** Ce que Linux dit du réseau de l'espace où tourne l'essai. */
export interface NetworkFacts {
  interfaces: string
  routes: string
  routes6: string
  hasTailscale: boolean
  /** Témoins : la même commande doit réussir en local avant qu'un échec vers l'extérieur prouve quelque chose. */
  localPort: Result
  localName: Result
  outsidePort: Result
  outsideName: Result
}

/** Raison de refuser, ou `null` si l'absence de réseau est prouvée. Au moindre doute, refuse. */
export function findNetworkDoubt(facts: NetworkFacts): string | null {
  const names = facts.interfaces.trim().split('\n').slice(2).map(line => line.match(/^\s*([^\s:]+):/)?.[1])
  if (!names.length || names.includes(undefined)) return 'la liste des interfaces réseau est illisible'
  if (names.join() !== 'lo') return `interfaces réseau présentes : ${names.join(', ')}`

  const [header, ...routes] = facts.routes.trim().split('\n')
  if (!header?.startsWith('Iface')) return 'la liste des routes IPv4 est illisible'
  if (routes.some(line => line.trim().split(/\s+/)[0] !== 'lo')) return 'une route IPv4 sort de la machine'
  const routes6 = facts.routes6.split('\n').filter(line => line.trim()).map(line => line.trim().split(/\s+/))
  if (routes6.some(columns => columns.length !== 10)) return 'la liste des routes IPv6 est illisible'
  if (routes6.some(columns => columns[9] !== 'lo')) return 'une route IPv6 sort de la machine'

  // Ce programme ouvrirait des connexions pour nous, hors de cet espace.
  if (facts.hasTailscale) return 'Tailscale est accessible'

  if (facts.localPort.code !== 0) return 'le contrôle des connexions ne marche pas'
  if (facts.outsidePort.code === 0) return 'le réseau extérieur est joignable'
  if (facts.outsidePort.code !== 1 || !facts.outsidePort.error.includes('Network is unreachable')) return 'le contrôle des connexions ne prouve rien'
  if (facts.localName.code !== 0) return 'le contrôle des noms ne marche pas'
  if (facts.outsideName.code === 0) return 'un nom extérieur est résolu'
  // 2 : getent a bien cherché, sans rien trouver.
  if (facts.outsideName.code !== 2) return 'le contrôle des noms ne prouve rien'
  return null
}

function readNetworkFacts(): NetworkFacts {
  const run = (...command: string[]): Result => {
    try {
      const { exitCode, stderr } = Bun.spawnSync(['timeout', '5', ...command], { env: { PATH: process.env.PATH ?? '', LC_ALL: 'C' }, stdout: 'ignore', stderr: 'pipe' })
      return { code: exitCode, error: stderr.toString() }
    } catch (error) {
      return { code: null, error: String(error) }
    }
  }
  const connect = (host: string, port: number) => run('bash', '-c', `exec 3<>/dev/tcp/${host}/${port}`)
  const listener = Bun.listen({ hostname: '127.0.0.1', port: 0, socket: { data() {} } })
  try {
    return {
      interfaces: readFileSync('/proc/net/dev', 'utf8'),
      routes: readFileSync('/proc/net/route', 'utf8'),
      routes6: readFileSync('/proc/net/ipv6_route', 'utf8'),
      hasTailscale: existsSync('/run/tailscale/tailscaled.sock'),
      localPort: connect('127.0.0.1', listener.port),
      localName: run('getent', 'hosts', 'localhost'),
      outsidePort: connect('1.1.1.1', 443),
      outsideName: run('getent', 'hosts', 'example.com'),
    }
  } finally {
    listener.stop(true)
  }
}

export function assertOfflineWorks(): void {
  if (isLinux) {
    const doubt = findNetworkDoubt(readNetworkFacts())
    if (doubt) throw new Error(`Parcours refusé : ${doubt}`)
    return
  }
  if (process.platform !== 'darwin') throw new Error('Parcours refusé : le blocage du réseau n’existe que sur macOS et Linux')
  const probe = (host: string, port: number) => Bun.spawnSync(offline(['/usr/bin/nc', '-z', '-G', '2', host, String(port)])).exitCode
  if (probe('1.1.1.1', 443) === 0) throw new Error('Parcours refusé : le réseau extérieur est joignable')
}
