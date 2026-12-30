import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'

const src = new URL('../src/', import.meta.url)

test('les mails du site disent « tu », jamais « vous »', () => {
  // Le contenu éditorial (generated/) parle parfois à tout le groupe.
  const files = readdirSync(src, { recursive: true }).filter(file => /\.tsx?$/.test(file) && !file.startsWith('generated'))
  expect(files.length).toBeGreaterThan(10)
  const formal = files.flatMap(file => readFileSync(new URL(file, src), 'utf8').split('\n')
    .filter(line => /(?<!\p{L})(vous|votre|vos)(?!\p{L})/iu.test(line))
    .map(line => `${file} : ${line.trim()}`))
  expect(formal).toEqual([])
})
