import { expect, test } from 'bun:test'

import { getAuthorName } from './authorName.ts'

test('un nom absent, vide ou fait d’espaces devient « Anonyme »', () => {
  for (const empty of [null, '', '   ', '\u00a0\n']) expect(getAuthorName(empty)).toBe('Anonyme')
})

test('un vrai nom reste affiché, sans espaces autour', () => {
  expect(getAuthorName(' Camille Dupont ')).toBe('Camille Dupont')
})
