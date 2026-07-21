import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

export type DirectoryBuilder = (stagingDir: string) => void

/**
 * Builds a complete directory beside its destination, then publishes it with
 * directory renames. The previous destination remains available until the
 * staged tree has been built successfully and is restored if publication fails.
 */
export function publishDirectoryAtomically(targetDir: string, build: DirectoryBuilder): void {
  const parentDir = dirname(targetDir)
  const targetName = basename(targetDir)
  mkdirSync(parentDir, { recursive: true })

  const stagingDir = mkdtempSync(join(parentDir, `.${targetName}.sync-`))
  const backupDir = join(parentDir, `.${targetName}.backup-${basename(stagingDir)}`)
  let previousMoved = false
  let published = false

  try {
    build(stagingDir)

    if (existsSync(targetDir)) {
      renameSync(targetDir, backupDir)
      previousMoved = true
    }

    try {
      renameSync(stagingDir, targetDir)
      published = true
    } catch (publishError) {
      if (previousMoved && !existsSync(targetDir) && existsSync(backupDir)) {
        renameSync(backupDir, targetDir)
        previousMoved = false
      }
      throw publishError
    }

    if (previousMoved) {
      rmSync(backupDir, { recursive: true, force: true })
      previousMoved = false
    }
  } finally {
    if (!published && existsSync(stagingDir)) {
      rmSync(stagingDir, { recursive: true, force: true })
    }

    if (published && existsSync(backupDir)) {
      rmSync(backupDir, { recursive: true, force: true })
    }
  }
}
