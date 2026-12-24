import { randomUUID } from 'node:crypto'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'

const DIRNAME = 'floatnote'
const NOTES = 'floatnote-notes'
const IMAGES = 'floatnote-images'
const TRASH = 'floatnote-trash'
const INDEX = 'floatnote-index.json'
const JOURNAL = 'floatnote-journal'
const MAX_ITEMS = 500
const MAX_NOTE_BYTES = 2 * 1024 * 1024
const MAX_IMAGE_BYTES = 30 * 1024 * 1024
const MAX_THUMBNAIL_BYTES = 1024 * 1024
const MAX_TITLE = 200
const MAX_EXCERPT = 400

const IMAGE_TYPES = [
  { mime: 'image/png', ext: '.png', test: b => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  { mime: 'image/jpeg', ext: '.jpg', test: b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/gif', ext: '.gif', test: b => b.length > 6 && (b.subarray(0, 6).toString('ascii') === 'GIF87a' || b.subarray(0, 6).toString('ascii') === 'GIF89a') },
  { mime: 'image/webp', ext: '.webp', test: b => b.length > 12 && b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP' },
  { mime: 'image/bmp', ext: '.bmp', test: b => b.length > 2 && b[0] === 0x42 && b[1] === 0x4d },
  { mime: 'image/avif', ext: '.avif', test: b => b.length > 12 && b.subarray(4, 8).toString('ascii') === 'ftyp' && /avif|avis/.test(b.subarray(8, 32).toString('ascii')) },
]

const EMPTY_INDEX = () => ({ version: 1, sessions: {} })
const now = () => new Date().toISOString()

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function cleanTitle(value, fallback = 'Untitled') {
  const text = typeof value === 'string' ? value.replace(/[\r\n]+/g, ' ').trim() : ''
  return (text || fallback).slice(0, MAX_TITLE)
}

function cleanText(value) {
  return typeof value === 'string' ? value : ''
}

function validItem(item) {
  if (!isPlainObject(item)) return false
  if (typeof item.id !== 'string' || !item.id) return false
  if (item.type !== 'note' && item.type !== 'image') return false
  if (typeof item.filename !== 'string' || !item.filename) return false
  if (item.filename === '.' || item.filename === '..') return false
  if (item.filename.includes('\0') || path.basename(item.filename) !== item.filename) return false
  return true
}

function itemFilePath(loc, item) {
  if (!validItem(item)) throw new Error('The item record is invalid')
  return path.join(item.type === 'note' ? loc.notes : loc.images, item.filename)
}

async function regularFile(file) {
  const stat = await fs.lstat(file)
  if (!stat.isFile()) throw new Error('The item is not a regular file')
  return stat
}

async function ensureDirectory(dir) {
  await fs.mkdir(dir, { recursive: true })
  const stat = await fs.lstat(dir)
  if (!stat.isDirectory()) throw new Error('FloatNote storage path is invalid')
}

function safeBaseName(name) {
  let base = typeof name === 'string' ? name : ''
  base = base.replace(/[\u0000-\u001f\u007f]/g, '').replace(/[\\/:*?"<>|]/g, '_').trim()
  base = base.replace(/^\.+/, '').replace(/[. ]+$/g, '')
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(base)) base = `_${base}`
  if (!base) base = 'item'
  return base.slice(0, 120)
}

function extensionOf(filename) {
  return path.extname(filename || '').toLowerCase()
}

function detectImage(buffer) {
  return IMAGE_TYPES.find(type => type.test(buffer)) || null
}

function sessionHash(sessionId) {
  return createHash('sha256').update(String(sessionId)).digest('hex').slice(0, 24)
}

async function exists(target) {
  try { await fs.access(target); return true } catch { return false }
}

async function writeAtomic(file, data, encoding) {
  const temp = `${file}.${randomUUID()}.tmp`
  try {
    await fs.writeFile(temp, data, encoding)
    await fs.rename(temp, file)
  } catch (error) {
    await fs.rm(temp, { force: true }).catch(() => {})
    throw error
  }
}

async function readHead(file, maxBytes) {
  const handle = await fs.open(file, 'r')
  try {
    const buffer = Buffer.alloc(maxBytes)
    const { bytesRead } = await handle.read(buffer, 0, maxBytes, 0)
    return buffer.subarray(0, bytesRead).toString('utf8')
  } finally {
    await handle.close()
  }
}

function excerptOf(body) {
  return cleanText(body).slice(0, MAX_EXCERPT)
}

function validAuxFilename(name) {
  return typeof name === 'string' && !!name && name !== '.' && name !== '..'
    && !name.includes('\0') && path.basename(name) === name
}

function hasSessionItem(index, sessionId, id) {
  const record = index.sessions && index.sessions[sessionId]
  return !!(isPlainObject(record) && Array.isArray(record.items)
    && record.items.some(item => item && item.id === id))
}

async function uniqueFile(dir, base, ext) {
  let candidate = path.join(dir, `${base}${ext}`)
  let n = 2
  while (await exists(candidate)) {
    candidate = path.join(dir, `${base}-${n}${ext}`)
    n += 1
  }
  return candidate
}

function noteFileContent(title, body) {
  return `# ${cleanTitle(title).replace(/\s+/g, ' ')}\n\n${body}`
}

function parseNoteFile(raw, fallbackTitle) {
  const match = /^# ([^\r\n]*)\r?\n(?:\r?\n)?([\s\S]*)$/.exec(raw)
  if (!match) return { title: cleanTitle(fallbackTitle), body: raw }
  return { title: cleanTitle(match[1], fallbackTitle), body: match[2] }
}

export class FloatNoteService extends TypertRemoteService {
  static inject = ['sessions', 'workingDirectory']

  constructor(ctx) {
    super(ctx, 'floatnote')
    this.locks = new Map()
  }

  /** Serialize operations that share a storage root, not the whole process. */
  serialize(root, work) {
    const previous = this.locks.get(root) || Promise.resolve()
    const next = previous.then(work, work)
    const settled = next.then(() => undefined, () => undefined)
    this.locks.set(root, settled)
    settled.finally(() => {
      if (this.locks.get(root) === settled) this.locks.delete(root)
    })
    return next
  }

  /** @remote floatnote/rpc — one lossless JSON RPC envelope for the FloatNote UI. */
  async rpc(body) {
    try {
      const request = typeof body === 'string' ? JSON.parse(body) : body
      if (!isPlainObject(request) || typeof request.op !== 'string') throw new Error('Invalid request')
      const data = await this.dispatch(request)
      return JSON.stringify({ ok: true, data })
    } catch (error) {
      return JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }

  sessionFor(sessionId) {
    if (typeof sessionId !== 'string' || !sessionId) throw new Error('A DSH session is required')
    const session = this.ctx.sessions.get(sessionId)
    if (!session) throw new Error('The DSH session is no longer open')
    return session
  }

  async location(sessionId) {
    const session = this.sessionFor(sessionId)
    const cwd = this.ctx.workingDirectory.get(session)
    if (typeof cwd !== 'string' || !cwd) throw new Error('This session has no working directory')
    const root = path.join(cwd, DIRNAME)
    const notes = path.join(root, NOTES)
    const images = path.join(root, IMAGES)
    const trashRoot = path.join(root, TRASH)
    const trash = path.join(trashRoot, sessionHash(sessionId))
    const journal = path.join(root, JOURNAL)
    await ensureDirectory(root)
    await Promise.all([
      ensureDirectory(notes), ensureDirectory(images), ensureDirectory(trashRoot),
      ensureDirectory(trash), ensureDirectory(journal),
    ])
    return { root, notes, images, trashRoot, trash, journal, index: path.join(root, INDEX) }
  }

  async readIndex(loc) {
    let stat
    try {
      stat = await fs.lstat(loc.index)
    } catch (error) {
      if (error && error.code === 'ENOENT') return EMPTY_INDEX()
      throw error
    }
    if (!stat.isFile()) throw new Error('FloatNote index is not a regular file')
    let raw
    try {
      raw = await fs.readFile(loc.index, 'utf8')
    } catch (error) {
      if (error && error.code === 'ENOENT') return EMPTY_INDEX()
      throw error
    }
    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      await this.quarantineIndex(loc)
      return EMPTY_INDEX()
    }
    if (!isPlainObject(parsed) || !isPlainObject(parsed.sessions)) {
      await this.quarantineIndex(loc)
      return EMPTY_INDEX()
    }
    return { version: 1, sessions: parsed.sessions }
  }

  async quarantineIndex(loc) {
    const broken = `${loc.index}.broken-${Date.now()}`
    await fs.rename(loc.index, broken)
  }

  async writeIndex(loc, index) {
    await writeAtomic(loc.index, JSON.stringify(index, null, 2), 'utf8')
  }

  async beginJournal(loc, entry) {
    const journalId = randomUUID()
    const file = path.join(loc.journal, `${journalId}.json`)
    await writeAtomic(file, JSON.stringify({ ...entry, journalId, at: now() }), 'utf8')
    return { id: journalId, file, entry }
  }

  async endJournal(loc, journal) {
    if (!journal) return
    await fs.rm(journal.file, { force: true }).catch(() => {})
    const backup = journal.entry && journal.entry.backup
    if (validAuxFilename(backup)) {
      await fs.rm(path.join(loc.journal, backup), { force: true }).catch(() => {})
    }
  }

  /**
   * Recover operations interrupted between the file mutation and the index commit.
   * The index is authoritative: if it contains the post-operation record, the
   * operation is committed; otherwise the file mutation is rolled back.
   */
  async recoverTransactions(loc, index) {
    let names
    try {
      names = await fs.readdir(loc.journal)
    } catch (error) {
      if (error && error.code === 'ENOENT') return
      throw error
    }
    for (const name of names) {
      if (!name.endsWith('.json')) continue
      const file = path.join(loc.journal, name)
      let entry
      try {
        entry = JSON.parse(await fs.readFile(file, 'utf8'))
      } catch {
        continue
      }
      if (!isPlainObject(entry) || typeof entry.kind !== 'string' || typeof entry.sessionId !== 'string') continue
      const record = index.sessions[entry.sessionId]
      const items = isPlainObject(record) && Array.isArray(record.items) ? record.items : []
      const item = typeof entry.id === 'string' ? items.find(candidate => candidate && candidate.id === entry.id) : null
      const filePath = (dir, filename) => validAuxFilename(filename) ? path.join(dir, filename) : null

      if (entry.kind === 'create') {
        if (!item) {
          const { item: created } = entry
          if (isPlainObject(created)) {
            const original = filePath(created.type === 'note' ? loc.notes : loc.images, created.filename)
            if (original) await fs.rm(original, { force: true }).catch(() => {})
            const thumb = filePath(loc.images, created.thumbnail)
            if (thumb) await fs.rm(thumb, { force: true }).catch(() => {})
          }
        }
      } else if (entry.kind === 'save') {
        const committed = item && item.updatedAt === entry.newUpdatedAt
        if (!committed) {
          const target = filePath(loc.notes, entry.filename)
          const backup = filePath(loc.journal, entry.backup)
          if (target) {
            if (entry.oldExists && backup && await exists(backup)) {
              await writeAtomic(target, await fs.readFile(backup))
            } else if (!entry.oldExists) {
              await fs.rm(target, { force: true }).catch(() => {})
            }
          }
        }
      } else if (entry.kind === 'rename') {
        const committed = item && item.filename === entry.newFilename
        if (!committed) {
          const oldFile = filePath(loc.images, entry.oldFilename)
          const newFile = filePath(loc.images, entry.newFilename)
          if (oldFile && newFile && !(await exists(oldFile)) && await exists(newFile)) {
            await fs.rename(newFile, oldFile)
          }
        }
      } else if (entry.kind === 'delete') {
        const committed = !item
        if (!committed) {
          const pairs = [
            [entry.trashFile, filePath(loc.images, entry.filename)],
            [entry.trashThumbnail, filePath(loc.images, entry.thumbnail)],
          ]
          for (const [trashName, original] of pairs) {
            const trashFile = filePath(loc.trash, trashName)
            if (original && trashFile && !(await exists(original)) && await exists(trashFile)) {
              await fs.rename(trashFile, original)
            }
          }
        }
      }
      await fs.rm(file, { force: true }).catch(() => {})
      const backup = filePath(loc.journal, entry.backup)
      if (backup) await fs.rm(backup, { force: true }).catch(() => {})
    }
  }

  sessionRecord(index, sessionId) {
    if (!isPlainObject(index.sessions[sessionId])) {
      index.sessions[sessionId] = { items: [], settings: { sortMode: 'manual', window: null, button: null, itemSizes: {} } }
    }
    const record = index.sessions[sessionId]
    if (!Array.isArray(record.items)) record.items = []
    if (!isPlainObject(record.settings)) record.settings = { sortMode: 'manual', window: null, button: null, itemSizes: {} }
    if (record.settings.sortMode === 'oldest') record.settings.sortMode = 'createdAsc'
    if (record.settings.sortMode === 'newest') record.settings.sortMode = 'manual'
    if (!['createdAsc', 'createdDesc', 'updatedAsc', 'updatedDesc', 'manual'].includes(record.settings.sortMode)) record.settings.sortMode = 'manual'
    if (!isPlainObject(record.settings.itemSizes)) record.settings.itemSizes = {}
    return record
  }

  async snapshot(sessionId, loc, index) {
    const record = this.sessionRecord(index, sessionId)
    let items = record.items
    const sortMode = record.settings.sortMode
    const byCreated = (a, b) => String(a.createdAt).localeCompare(String(b.createdAt))
    const byUpdated = (a, b) => String(a.updatedAt || a.createdAt).localeCompare(String(b.updatedAt || b.createdAt))
    if (sortMode === 'createdAsc') items = [...items].sort(byCreated)
    if (sortMode === 'createdDesc') items = [...items].sort((a, b) => byCreated(b, a))
    if (sortMode === 'updatedAsc') items = [...items].sort(byUpdated)
    if (sortMode === 'updatedDesc') items = [...items].sort((a, b) => byUpdated(b, a))
    const out = []
    for (const item of items) {
      if (!validItem(item)) continue
      const file = itemFilePath(loc, item)
      let existsOnDisk = true
      try {
        const stat = await regularFile(file)
        if (item.type === 'note') {
          if (typeof item.excerpt !== 'string') {
            const raw = await readHead(file, 2048)
            item.excerpt = excerptOf(parseNoteFile(raw, item.title).body)
          }
          item.size = stat.size
        } else {
          item.size = stat.size
        }
      } catch { existsOnDisk = false }
      out.push({
        id: item.id,
        type: item.type,
        title: item.title,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        pinned: !!item.pinned,
        filename: item.filename,
        path: file,
        mime: item.mime,
        size: item.size,
        missing: !existsOnDisk,
        ...(item.type === 'note' ? { excerpt: item.excerpt || '', bodyLoaded: false } : {}),
        ...(item.type === 'image' ? { hasThumbnail: !!item.thumbnail && validAuxFilename(item.thumbnail) } : {}),
      })
    }
    return {
      items: out,
      settings: {
        sortMode: record.settings.sortMode || 'manual',
        window: record.settings.window || null,
        button: record.settings.button || null,
        itemSizes: record.settings.itemSizes || {},
      },
    }
  }

  findItem(record, id) {
    const item = record.items.find(candidate => candidate.id === id)
    if (!item) throw new Error('The item no longer exists')
    if (!validItem(item)) throw new Error('The item record is invalid')
    return item
  }

  async dispatch(request) {
    const { op, sessionId } = request
    const loc = await this.location(sessionId)
    return this.serialize(loc.root, async () => {
      const index = await this.readIndex(loc)
      await this.recoverTransactions(loc, index)
      const record = this.sessionRecord(index, sessionId)

      if (op === 'snapshot') return this.snapshot(sessionId, loc, index)

      if (op === 'createNote') {
        if (record.items.length >= MAX_ITEMS) throw new Error('FloatNote holds at most 500 items')
        const title = cleanTitle(request.title, 'Untitled')
        const body = cleanText(request.body)
        if (Buffer.byteLength(body, 'utf8') > MAX_NOTE_BYTES) throw new Error('The note is too large')
        const id = randomUUID()
        const filename = `note-${id}.md`
        const timestamp = now()
        const item = {
          id, sessionId, type: 'note', filename, title, excerpt: excerptOf(body),
          createdAt: timestamp, updatedAt: timestamp, pinned: false,
        }
        const file = path.join(loc.notes, filename)
        const journal = await this.beginJournal(loc, { kind: 'create', sessionId, id, item })
        try {
          await writeAtomic(file, noteFileContent(title, body), 'utf8')
          record.items.push(item)
          await this.writeIndex(loc, index)
        } catch (error) {
          record.items = record.items.filter(candidate => candidate.id !== id)
          let committed = false
          let known = false
          try {
            committed = hasSessionItem(await this.readIndex(loc), sessionId, id)
            known = true
          } catch {}
          if (committed) {
            await this.endJournal(loc, journal)
            return this.snapshot(sessionId, loc, await this.readIndex(loc))
          }
          if (!known) throw error
          let cleaned = false
          try { await fs.rm(file, { force: true }); cleaned = true } catch {}
          if (cleaned) await this.endJournal(loc, journal)
          throw error
        }
        await this.endJournal(loc, journal)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'saveNote') {
        const item = this.findItem(record, request.id)
        if (item.type !== 'note') throw new Error('Not a note')
        const title = cleanTitle(request.title, 'Untitled')
        const body = cleanText(request.body)
        if (Buffer.byteLength(body, 'utf8') > MAX_NOTE_BYTES) throw new Error('The note is too large')
        const file = itemFilePath(loc, item)
        let oldBuffer = null
        try {
          const stat = await fs.lstat(file)
          if (!stat.isFile()) throw new Error('The item is not a regular file')
          oldBuffer = await fs.readFile(file)
        } catch (error) {
          if (!error || error.code !== 'ENOENT') throw error
        }
        let backupName = null
        if (oldBuffer) {
          backupName = `save-${item.id}-${randomUUID()}.bak`
          await writeAtomic(path.join(loc.journal, backupName), oldBuffer)
        }
        const newUpdatedAt = now()
        let journal
        try {
          journal = await this.beginJournal(loc, {
            kind: 'save', sessionId, id: item.id, filename: item.filename,
            newUpdatedAt, oldExists: !!oldBuffer, backup: backupName,
          })
        } catch (error) {
          if (backupName) await fs.rm(path.join(loc.journal, backupName), { force: true }).catch(() => {})
          throw error
        }
        try {
          await writeAtomic(file, noteFileContent(title, body), 'utf8')
          item.title = title
          item.updatedAt = newUpdatedAt
          item.excerpt = excerptOf(body)
          await this.writeIndex(loc, index)
        } catch (error) {
          let committed = false
          let known = false
          try {
            const fresh = await this.readIndex(loc)
            committed = hasSessionItem(fresh, sessionId, item.id)
              && (fresh.sessions[sessionId].items.find(candidate => candidate.id === item.id) || {}).updatedAt === newUpdatedAt
            known = true
          } catch {}
          if (committed) {
            await this.endJournal(loc, journal)
            return this.snapshot(sessionId, loc, await this.readIndex(loc))
          }
          if (!known) throw error
          let rolledBack = false
          try {
            if (oldBuffer) await writeAtomic(file, oldBuffer)
            else await fs.rm(file, { force: true })
            rolledBack = true
          } catch {}
          if (rolledBack) await this.endJournal(loc, journal)
          throw error
        }
        await this.endJournal(loc, journal)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'addImage') {
        if (record.items.length >= MAX_ITEMS) throw new Error('FloatNote holds at most 500 items')
        const base64 = cleanText(request.dataBase64)
        if (!base64) throw new Error('The image is empty')
        if (base64.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 8) throw new Error('The image must be 30 MB or smaller')
        const buffer = Buffer.from(base64, 'base64')
        if (!buffer.length) throw new Error('The image is empty')
        if (buffer.length > MAX_IMAGE_BYTES) throw new Error('The image must be 30 MB or smaller')
        const detected = detectImage(buffer)
        if (!detected) throw new Error('Only PNG, JPEG, GIF, WebP, BMP and AVIF images are accepted')
        let thumbBuffer = null
        let thumbType = null
        if (typeof request.thumbnailBase64 === 'string' && request.thumbnailBase64) {
          if (request.thumbnailBase64.length > Math.ceil(MAX_THUMBNAIL_BYTES / 3) * 4 + 8) throw new Error('The thumbnail is too large')
          thumbBuffer = Buffer.from(request.thumbnailBase64, 'base64')
          if (!thumbBuffer.length || thumbBuffer.length > MAX_THUMBNAIL_BYTES) throw new Error('The thumbnail is invalid')
          thumbType = detectImage(thumbBuffer)
          if (!thumbType) throw new Error('The thumbnail type is invalid')
        }
        const id = randomUUID()
        const filename = `img-${id}${detected.ext}`
        const thumbnail = thumbBuffer ? `img-${id}.thumb${thumbType.ext}` : undefined
        const timestamp = now()
        const source = safeBaseName(cleanText(request.name).replace(/\.[^.]+$/, ''))
        const item = {
          id, sessionId, type: 'image', filename, title: cleanTitle(`${source}${detected.ext}`, `image${detected.ext}`),
          mime: detected.mime, size: buffer.length, createdAt: timestamp, updatedAt: timestamp, pinned: false,
          ...(thumbnail ? { thumbnail } : {}),
        }
        const file = path.join(loc.images, filename)
        const thumbFile = thumbnail ? path.join(loc.images, thumbnail) : null
        const journal = await this.beginJournal(loc, { kind: 'create', sessionId, id, item })
        try {
          await writeAtomic(file, buffer)
          if (thumbBuffer && thumbFile) await writeAtomic(thumbFile, thumbBuffer)
          record.items.push(item)
          await this.writeIndex(loc, index)
        } catch (error) {
          record.items = record.items.filter(candidate => candidate.id !== id)
          let committed = false
          let known = false
          try {
            committed = hasSessionItem(await this.readIndex(loc), sessionId, id)
            known = true
          } catch {}
          if (committed) {
            await this.endJournal(loc, journal)
            return this.snapshot(sessionId, loc, await this.readIndex(loc))
          }
          if (!known) throw error
          let cleaned = false
          try {
            await fs.rm(file, { force: true })
            if (thumbFile) await fs.rm(thumbFile, { force: true })
            cleaned = true
          } catch {}
          if (cleaned) await this.endJournal(loc, journal)
          throw error
        }
        await this.endJournal(loc, journal)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'getNote') {
        const item = this.findItem(record, request.id)
        if (item.type !== 'note') throw new Error('Not a note')
        const file = itemFilePath(loc, item)
        await regularFile(file)
        const raw = await fs.readFile(file, 'utf8')
        const parsed = parseNoteFile(raw, item.title)
        return { id: item.id, title: parsed.title, body: parsed.body, updatedAt: item.updatedAt }
      }

      if (op === 'getImage') {
        const item = this.findItem(record, request.id)
        if (item.type !== 'image') throw new Error('Not an image')
        let file = null
        let buffer = null
        let detected = null
        const wantsThumbnail = request.variant === 'thumbnail'
        if (wantsThumbnail && validAuxFilename(item.thumbnail)) {
          const thumbFile = path.join(loc.images, item.thumbnail)
          try {
            await regularFile(thumbFile)
            const candidate = await fs.readFile(thumbFile)
            const candidateType = detectImage(candidate)
            if (candidateType) { file = thumbFile; buffer = candidate; detected = candidateType }
          } catch {}
        }
        if (!file) {
          file = itemFilePath(loc, item)
          await regularFile(file)
          buffer = await fs.readFile(file)
          detected = detectImage(buffer)
        }
        if (!detected) throw new Error('The image file is invalid')
        return { dataUrl: `data:${detected.mime};base64,${buffer.toString('base64')}`, variant: file === itemFilePath(loc, item) ? 'full' : 'thumbnail' }
      }

      if (op === 'renameItem') {
        const item = this.findItem(record, request.id)
        if (item.type !== 'image') throw new Error('Only image files can be renamed; edit a note title in its editor')
        const oldFile = itemFilePath(loc, item)
        const ext = extensionOf(item.filename) || '.png'
        let wanted = cleanText(request.name).trim()
        if (wanted.toLowerCase().endsWith(ext)) wanted = wanted.slice(0, -ext.length)
        const base = safeBaseName(wanted)
        const newFile = wanted.toLowerCase() === path.parse(item.filename).name.toLowerCase()
          ? oldFile
          : await uniqueFile(loc.images, base, ext)
        const newFilename = path.basename(newFile)
        let journal = null
        if (newFile !== oldFile) {
          journal = await this.beginJournal(loc, {
            kind: 'rename', sessionId, id: item.id, oldFilename: item.filename, newFilename,
          })
          try {
            await fs.rename(oldFile, newFile)
            item.filename = newFilename
          } catch (error) {
            await this.endJournal(loc, journal)
            throw error
          }
        }
        item.title = cleanTitle(`${path.parse(item.filename).name}${ext}`)
        item.updatedAt = now()
        try {
          await this.writeIndex(loc, index)
        } catch (error) {
          let committed = false
          let known = false
          try {
            const fresh = await this.readIndex(loc)
            const saved = (fresh.sessions[sessionId] && fresh.sessions[sessionId].items || [])
              .find(candidate => candidate.id === item.id)
            committed = !!saved && saved.filename === newFilename
            known = true
          } catch {}
          if (committed) {
            await this.endJournal(loc, journal)
            return this.snapshot(sessionId, loc, await this.readIndex(loc))
          }
          if (!known) throw error
          if (newFile !== oldFile) {
            try {
              if (!(await exists(oldFile)) && await exists(newFile)) await fs.rename(newFile, oldFile)
              await this.endJournal(loc, journal)
            } catch {}
          }
          throw error
        }
        await this.endJournal(loc, journal)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'deleteItem') {
        const item = this.findItem(record, request.id)
        const file = itemFilePath(loc, item)
        const thumbFilename = validAuxFilename(item.thumbnail) ? item.thumbnail : null
        const stamp = Date.now()
        const trashFile = path.join(loc.trash, `${stamp}-${safeBaseName(item.filename)}`)
        const trashThumbnail = thumbFilename ? path.join(loc.trash, `${stamp}-${safeBaseName(thumbFilename)}`) : null
        const journal = await this.beginJournal(loc, {
          kind: 'delete', sessionId, id: item.id, filename: item.filename, thumbnail: thumbFilename,
          trashFile: path.basename(trashFile), trashThumbnail: trashThumbnail ? path.basename(trashThumbnail) : null,
        })
        try {
          try { await fs.rename(file, trashFile) } catch (error) {
            if (!error || error.code !== 'ENOENT') throw error
          }
          if (thumbFilename && trashThumbnail) {
            try { await fs.rename(path.join(loc.images, thumbFilename), trashThumbnail) } catch (error) {
              if (!error || error.code !== 'ENOENT') throw error
            }
          }
          record.items = record.items.filter(candidate => candidate.id !== item.id)
          await this.writeIndex(loc, index)
        } catch (error) {
          let committed = false
          let known = false
          try {
            committed = !hasSessionItem(await this.readIndex(loc), sessionId, item.id)
            known = true
          } catch {}
          if (committed) {
            await this.endJournal(loc, journal)
            return this.snapshot(sessionId, loc, await this.readIndex(loc))
          }
          if (!known) throw error
          let rolledBack = true
          for (const [trash, original] of [[trashFile, file], [trashThumbnail, thumbFilename ? path.join(loc.images, thumbFilename) : null]]) {
            if (!original) continue
            try {
              if (!(await exists(original)) && await exists(trash)) await fs.rename(trash, original)
            } catch { rolledBack = false }
          }
          if (rolledBack) await this.endJournal(loc, journal)
          throw error
        }
        await this.endJournal(loc, journal)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'pinItem') {
        const item = this.findItem(record, request.id)
        item.pinned = !!request.pinned
        item.updatedAt = now()
        await this.writeIndex(loc, index)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'reorder') {
        const ids = Array.isArray(request.ids) ? request.ids.filter(id => typeof id === 'string') : []
        const byId = new Map(record.items.map(item => [item.id, item]))
        const ordered = []
        for (const id of ids) {
          const item = byId.get(id)
          if (item) { ordered.push(item); byId.delete(id) }
        }
        for (const item of byId.values()) ordered.push(item)
        record.items = ordered
        record.settings.sortMode = 'manual'
        await this.writeIndex(loc, index)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'setSettings') {
        const settings = record.settings
        if (['createdAsc', 'createdDesc', 'updatedAsc', 'updatedDesc', 'manual'].includes(request.sortMode)) settings.sortMode = request.sortMode
        if (isPlainObject(request.window)) {
          settings.window = {
            x: Number(request.window.x), y: Number(request.window.y),
            w: Number(request.window.w), h: Number(request.window.h),
          }
          if (!Number.isFinite(settings.window.x) || !Number.isFinite(settings.window.y)
            || !Number.isFinite(settings.window.w) || !Number.isFinite(settings.window.h)) throw new Error('Invalid window geometry')
        }
        if (request.button === null) settings.button = null
        else if (isPlainObject(request.button)) {
          settings.button = { x: Number(request.button.x), y: Number(request.button.y) }
          if (!Number.isFinite(settings.button.x) || !Number.isFinite(settings.button.y)) throw new Error('Invalid button position')
        }
        if (isPlainObject(request.itemSize) && typeof request.itemSize.id === 'string' && request.itemSize.id) {
          const w = Number(request.itemSize.w)
          const h = Number(request.itemSize.h)
          if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
            settings.itemSizes[request.itemSize.id] = { w, h }
          }
        }
        await this.writeIndex(loc, index)
        return this.snapshot(sessionId, loc, index)
      }

      if (op === 'emptyTrash') {
        await fs.rm(loc.trash, { recursive: true, force: true })
        await fs.mkdir(loc.trash, { recursive: true })
        return { emptied: true }
      }

      if (op === 'openTrash') {
        await fs.mkdir(loc.trash, { recursive: true })
        await this.openHostPath(loc.trash)
        return { opened: true }
      }

      if (op === 'openItem' || op === 'revealItem') {
        const item = this.findItem(record, request.id)
        const file = itemFilePath(loc, item)
        await regularFile(file)
        await this.openHostPath(file, op === 'revealItem' ? 'reveal' : undefined)
        return { opened: true }
      }

      throw new Error(`Unknown operation: ${op}`)
    })
  }

  async openHostPath(target, action) {
    const desktop = typeof this.ctx.get === 'function' ? this.ctx.get('desktopFiles') : this.ctx.desktopFiles
    if (!desktop || typeof desktop.open !== 'function') throw new Error('Desktop file access is unavailable in this environment')
    await desktop.open({ path: target, ...(action ? { action } : {}) }, new AbortController().signal)
  }
}

// Mark the public RPC method without requiring a decorator transform in the user bundle.
const markerProto = FloatNoteService.prototype
Remote('rpc')(markerProto.rpc, {
  kind: 'method',
  name: 'rpc',
  static: false,
  private: false,
  addInitializer(initializer) {
    initializer.call(Object.create(markerProto))
  },
})

export default FloatNoteService
