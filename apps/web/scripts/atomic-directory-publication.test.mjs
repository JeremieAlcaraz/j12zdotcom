import { afterEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

import { publishDirectoryAtomically } from './atomic-directory-publication.ts'

const roots = []

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true })
  }
})

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'j12z-content-sync-'))
  roots.push(root)
  const target = join(root, 'dev')
  mkdirSync(target)
  writeFileSync(join(target, 'article.mdx'), 'previous mirror\n')
  return { root, target }
}

function temporaryEntries(root) {
  return readdirSync(root).filter((entry) => entry.startsWith('.dev.sync-') || entry.startsWith('.dev.backup-'))
}

describe('publishDirectoryAtomically', () => {
  test('publishes a complete staged mirror and removes temporary directories', () => {
    const { root, target } = fixture()
    let targetStayedAvailableDuringBuild = false

    publishDirectoryAtomically(target, (stagingDir) => {
      targetStayedAvailableDuringBuild = readFileSync(join(target, 'article.mdx'), 'utf8') === 'previous mirror\n'
      mkdirSync(join(stagingDir, 'articles'), { recursive: true })
      writeFileSync(join(stagingDir, 'articles', 'article.mdx'), 'complete next mirror\n')
    })

    expect(targetStayedAvailableDuringBuild).toBe(true)
    expect(readFileSync(join(target, 'articles', 'article.mdx'), 'utf8')).toBe('complete next mirror\n')
    expect(temporaryEntries(root)).toEqual([])
  })

  test('keeps the previous mirror intact when staging fails', () => {
    const { root, target } = fixture()

    expect(() => publishDirectoryAtomically(target, (stagingDir) => {
      writeFileSync(join(stagingDir, 'partial.mdx'), 'incomplete')
      throw new Error('synthetic generation failure')
    })).toThrow('synthetic generation failure')

    expect(readFileSync(join(target, 'article.mdx'), 'utf8')).toBe('previous mirror\n')
    expect(temporaryEntries(root)).toEqual([])
  })

  test('restores the previous mirror when the staged directory cannot be published', () => {
    const { root, target } = fixture()

    expect(() => publishDirectoryAtomically(target, (stagingDir) => {
      rmSync(stagingDir, { recursive: true })
    })).toThrow()

    expect(readFileSync(join(target, 'article.mdx'), 'utf8')).toBe('previous mirror\n')
    expect(temporaryEntries(root)).toEqual([])
  })
})
