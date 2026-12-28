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
export const offline = (command: string[]) => ['/usr/bin/sandbox-exec', '-p', PROFILE, ...command]

export function assertOfflineWorks(): void {
  if (process.platform !== 'darwin') throw new Error('Parcours refusé : le blocage du réseau n’existe que sur macOS')
  const probe = (host: string, port: number) => Bun.spawnSync(offline(['/usr/bin/nc', '-z', '-G', '2', host, String(port)])).exitCode
  if (probe('1.1.1.1', 443) === 0) throw new Error('Parcours refusé : le réseau extérieur est joignable')
}
