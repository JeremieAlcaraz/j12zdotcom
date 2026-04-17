import { resolveMascotPosture } from '../src/content/model'

type Case = { input: string; expected: string }

const cases: Case[] = [
  { input: 'pointing', expected: 'pointing' },
  { input: 'point', expected: 'pointing' },
  { input: 'qu’elle montre un élément', expected: 'pointing' },
  { input: 'waving', expected: 'waving' },
  { input: 'bonjour', expected: 'waving' },
  { input: 'inconnu-total', expected: 'neutral' },
]

let failed = 0
for (const c of cases) {
  const got = resolveMascotPosture(c.input)
  if (got !== c.expected) {
    failed += 1
    console.error(`❌ input="${c.input}" expected="${c.expected}" got="${got}"`)
  } else {
    console.log(`✅ input="${c.input}" => "${got}"`)
  }
}

if (failed > 0) {
  console.error(`\n${failed} case(s) failed.`)
  process.exit(1)
}

console.log('\nAll mascot posture resolver cases passed.')
