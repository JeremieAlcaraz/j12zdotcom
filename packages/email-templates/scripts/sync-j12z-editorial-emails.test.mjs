import assert from "node:assert/strict"
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import test from "node:test"

import {
  loadEditorialEmailExport,
  renderGeneratedModule,
  syncEditorialEmails,
} from "./sync-j12z-editorial-emails.mjs"

const fixtures = resolve(dirname(fileURLToPath(import.meta.url)), "fixtures/editorial-emails")

function temporaryFixture() {
  const root = mkdtempSync(join(tmpdir(), "j12z-editorial-emails-"))
  const sourceRoot = join(root, "source")
  cpSync(fixtures, sourceRoot, { recursive: true })
  return {
    root,
    sourceRoot,
    outputPath: join(root, "generated", "editorial-emails.ts"),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  }
}

function readRecord(sourceRoot) {
  const path = join(sourceRoot, "emails/example-event-post-event.json")
  return { path, record: JSON.parse(readFileSync(path, "utf8")) }
}

test("fixture generation is deterministic and records source metadata", () => {
  const first = loadEditorialEmailExport(fixtures)
  const second = loadEditorialEmailExport(fixtures)
  const firstOutput = renderGeneratedModule(first)
  const secondOutput = renderGeneratedModule(second)

  assert.equal(firstOutput, secondOutput)
  assert.match(first.sourceRevision, /^[a-f0-9]{64}$/)
  assert.match(firstOutput, /Source schema: 1\.0\.0-internal-email/)
  assert.match(firstOutput, new RegExp(`Source revision: sha256:${first.sourceRevision}`))
  assert.deepEqual(Object.keys(first.registry), ["example-event-post-event"])
})

test("check mode accepts a current mirror without rewriting it", () => {
  const fixture = temporaryFixture()
  try {
    syncEditorialEmails({ sourceRoot: fixture.sourceRoot, outputPath: fixture.outputPath })
    const before = readFileSync(fixture.outputPath, "utf8")

    const result = syncEditorialEmails({ sourceRoot: fixture.sourceRoot, outputPath: fixture.outputPath, check: true })

    assert.equal(readFileSync(fixture.outputPath, "utf8"), before)
    assert.match(before, new RegExp(`sha256:${result.sourceRevision}`))
  } finally {
    fixture.cleanup()
  }
})

test("check mode rejects stale output and does not repair it", () => {
  const fixture = temporaryFixture()
  try {
    syncEditorialEmails({ sourceRoot: fixture.sourceRoot, outputPath: fixture.outputPath })
    writeFileSync(fixture.outputPath, "// stale mirror\n", "utf8")

    assert.throws(
      () => syncEditorialEmails({ sourceRoot: fixture.sourceRoot, outputPath: fixture.outputPath, check: true }),
      /generated mirror is stale/,
    )
    assert.equal(readFileSync(fixture.outputPath, "utf8"), "// stale mirror\n")
  } finally {
    fixture.cleanup()
  }
})

test("unsupported source schemas fail explicitly", () => {
  const fixture = temporaryFixture()
  try {
    const indexPath = join(fixture.sourceRoot, "index.json")
    const index = JSON.parse(readFileSync(indexPath, "utf8"))
    index.schemaVersion = "2.0.0-unknown"
    writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`)

    assert.throws(
      () => loadEditorialEmailExport(fixture.sourceRoot),
      /unsupported index schema 2\.0\.0-unknown/,
    )
  } finally {
    fixture.cleanup()
  }
})

test("unsafe index values and malformed manifest fields are rejected", () => {
  const fixture = temporaryFixture()
  try {
    const indexPath = join(fixture.sourceRoot, "index.json")
    const index = JSON.parse(readFileSync(indexPath, "utf8"))
    index.emails[0].id = 123
    index.emails[0].file = "emails/123.json"
    writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`)
    assert.throws(() => loadEditorialEmailExport(fixture.sourceRoot), /unsafe index item 123/)

    cpSync(fixtures, fixture.sourceRoot, { recursive: true, force: true })
    const { path, record } = readRecord(fixture.sourceRoot)
    record.manifest.subject = 123
    writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`)
    assert.throws(() => loadEditorialEmailExport(fixture.sourceRoot), /invalid manifest example-event-post-event/)
  } finally {
    fixture.cleanup()
  }
})

test("content or block-order changes produce a different source revision", () => {
  const fixture = temporaryFixture()
  try {
    const original = loadEditorialEmailExport(fixture.sourceRoot)
    const { path, record } = readRecord(fixture.sourceRoot)
    record.manifest.blocks.reverse()
    writeFileSync(path, `${JSON.stringify(record, null, 2)}\n`)

    const changed = loadEditorialEmailExport(fixture.sourceRoot)
    assert.notEqual(changed.sourceRevision, original.sourceRevision)
    assert.deepEqual(
      changed.registry["example-event-post-event"].blocks.map(block => block.type),
      ["signature", "resources", "paragraph"],
    )
  } finally {
    fixture.cleanup()
  }
})
