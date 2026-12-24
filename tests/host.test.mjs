import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import FloatNoteService from '../index.js'

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII='

async function setup() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'floatnote-test-'))
  const sessions = new Map([['s1', { id: 's1' }]])
  const ctx = {
    sessions: { get: (id) => sessions.get(id) },
    workingDirectory: { get: () => root },
  }
  const service = Object.create(FloatNoteService.prototype)
  service.ctx = ctx
  service.locks = new Map()
  const rpc = async (request, sessionId = 's1') => {
    const raw = await service.rpc(JSON.stringify({ ...request, sessionId }))
    const envelope = JSON.parse(raw)
    if (!envelope.ok) throw new Error(envelope.error)
    return envelope.data
  }
  return { root, service, rpc, cleanup: () => fs.rm(root, { recursive: true, force: true }) }
}

test('note lifecycle and lazy snapshot', async () => {
  const { rpc, cleanup } = await setup()
  try {
    const created = await rpc({ op: 'createNote', title: 'Hello', body: 'a long body '.repeat(100) })
    const item = created.items.find((candidate) => candidate.type === 'note')
    assert.ok(item)
    assert.equal(typeof item.excerpt, 'string')
    assert.equal(item.bodyLoaded, false)
    assert.equal('body' in item, false)
    const saved = await rpc({ op: 'saveNote', id: item.id, title: 'Changed', body: 'new body' })
    assert.equal(saved.items.find((candidate) => candidate.id === item.id).title, 'Changed')
    const note = await rpc({ op: 'getNote', id: item.id })
    assert.equal(note.title, 'Changed')
    assert.equal(note.body, 'new body')
    await rpc({ op: 'deleteItem', id: item.id })
    const after = await rpc({ op: 'snapshot' })
    assert.equal(after.items.some((candidate) => candidate.id === item.id), false)
  } finally { await cleanup() }
})

test('image lifecycle, thumbnail variant, and delete', async () => {
  const { rpc, cleanup } = await setup()
  try {
    const snap = await rpc({ op: 'addImage', name: 'dot', mime: 'image/png', dataBase64: PNG, thumbnailBase64: PNG })
    const item = snap.items.find((candidate) => candidate.type === 'image')
    assert.ok(item)
    assert.equal(item.hasThumbnail, true)
    const thumb = await rpc({ op: 'getImage', id: item.id, variant: 'thumbnail' })
    assert.equal(thumb.variant, 'thumbnail')
    assert.match(thumb.dataUrl, /^data:image\/png;base64,/)
    const full = await rpc({ op: 'getImage', id: item.id })
    assert.equal(full.variant, 'full')
    await rpc({ op: 'deleteItem', id: item.id })
    const after = await rpc({ op: 'snapshot' })
    assert.equal(after.items.some((candidate) => candidate.id === item.id), false)
  } finally { await cleanup() }
})

test('concurrent writes share a root lock', async () => {
  const { rpc, cleanup } = await setup()
  try {
    const results = await Promise.all(Array.from({ length: 12 }, (_, i) =>
      rpc({ op: 'createNote', title: `note ${i}`, body: `body ${i}` })))
    assert.equal(results.length, 12)
    const final = await rpc({ op: 'snapshot' })
    assert.equal(final.items.filter((item) => item.type === 'note').length, 12)
  } finally { await cleanup() }
})

test('interrupted save is rolled back from the journal', async () => {
  const { service, rpc, cleanup } = await setup()
  try {
    const created = await rpc({ op: 'createNote', title: 'Original', body: 'old' })
    const item = created.items.find((candidate) => candidate.type === 'note')
    const loc = await service.location('s1')
    const backupName = `save-${item.id}-test.bak`
    const backup = await fs.readFile(path.join(loc.notes, item.filename))
    await fs.writeFile(path.join(loc.journal, backupName), backup)
    await fs.writeFile(path.join(loc.notes, item.filename), '# Original\n\nnew crash content')
    await service.beginJournal(loc, {
      kind: 'save', sessionId: 's1', id: item.id, filename: item.filename,
      newUpdatedAt: '2099-01-01T00:00:00.000Z', oldExists: true, backup: backupName,
    })
    const note = await rpc({ op: 'getNote', id: item.id })
    assert.equal(note.body, 'old')
  } finally { await cleanup() }
})

test('corrupt index is quarantined instead of crashing', async () => {
  const { root, rpc, cleanup } = await setup()
  try {
    const indexDir = path.join(root, 'floatnote')
    await fs.mkdir(indexDir, { recursive: true })
    await fs.writeFile(path.join(indexDir, 'floatnote-index.json'), '{broken')
    const snap = await rpc({ op: 'snapshot' })
    assert.deepEqual(snap.items, [])
    const names = await fs.readdir(indexDir)
    assert.ok(names.some((name) => name.startsWith('floatnote-index.json.broken-')))
  } finally { await cleanup() }
})
