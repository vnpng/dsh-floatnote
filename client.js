window.__ModuleLoader__.load({
  id: '@vnpng/dsh-floatnote',
  factory(require) {
    const React = require('react')
    let ReactDOM = null
    try { ReactDOM = require('react-dom') } catch {}
    const { useState, useEffect, useRef } = React
    const h = React.createElement
    const PKG = '@vnpng/dsh-floatnote'
    const portal = ReactDOM && typeof ReactDOM.createPortal === 'function'
      ? ReactDOM.createPortal
      : (children) => children

    const ZH = (typeof navigator !== 'undefined' ? navigator.language : 'zh').toLowerCase().startsWith('zh')
    const STRINGS = {
      zh: {
        title: '浮笺', open: '打开浮笺', close: '关闭', newNote: '新建笔记', empty: '还没有内容。点击“新建笔记”，把图片拖进来，或选中浮窗后粘贴图片。',
        sortCreatedAsc: '按创建时间正序', sortCreatedDesc: '按创建时间倒序', sortUpdatedAsc: '按修改时间正序', sortUpdatedDesc: '按修改时间倒序', sortManual: '按手动拖拽排序', sortLabel: '排序', settings: '设置', cancel: '取消',
        emptyTrash: '清空回收站', openTrash: '打开回收站目录', trashConfirm: '确定清空本会话回收站里的全部内容吗？此操作不可撤销。',
        deleteConfirm: '确定把这张卡片移入回收站吗？', deleteTitle: '删除', pin: '置顶', unpin: '取消置顶', rename: '重命名', openFile: '用系统应用打开',
        reveal: '在文件管理器中显示', copyImage: '复制图片', copyPath: '复制路径', copyMarkdown: '复制 Markdown', preview: '打开预览', edit: '编辑笔记',
        noteTitle: '标题', save: '保存', saved: '已保存', editTab: '编辑', previewTab: '预览', untitled: '未命名', placeholder: '写点什么…（Markdown）',
        dropHint: '松开以添加图片', dragHint: '拖动卡片可调整顺序', onlyImages: '只支持图片文件：PNG、JPEG、GIF、WebP、BMP、AVIF。',
        pasteReject: '剪贴板里含有文字或非图片内容；一次只能粘贴纯图片。', copied: '已复制', copyFailed: '复制失败', imported: '已添加图片',
        deleted: '已移入回收站', loadError: '无法读取浮笺数据：', retry: '重试', closeEditor: '关闭编辑器', closePreview: '关闭预览', unsaved: '未保存',
        renamePrompt: '输入新的图片文件名（扩展名保持不变）', emptyTrashDone: '回收站已清空', missing: '文件缺失', saveFailed: '保存失败：',
        draftSaveFailed: '本地草稿保存失败，请检查浏览器存储空间；当前编辑内容仍保留在窗口中。', draftRestored: '已恢复未保存的编辑内容',
        pinOn: '已置顶', pinOff: '已取消置顶', settingsTitle: '浮笺设置', openFolderFailed: '无法打开目录：', openFailed: '无法打开：', more: '更多',
        createdTime: '创建时间', modifiedTime: '最后修改时间',
      },
      en: {
        title: 'FloatNote', open: 'Open FloatNote', close: 'Close', newNote: 'New note', empty: 'Nothing here yet. Create a note, drop images in, or select the window and paste an image.',
        sortCreatedAsc: 'Created time ascending', sortCreatedDesc: 'Created time descending', sortUpdatedAsc: 'Modified time ascending', sortUpdatedDesc: 'Modified time descending', sortManual: 'Manual drag order', sortLabel: 'Sort', settings: 'Settings', cancel: 'Cancel',
        emptyTrash: 'Empty trash', openTrash: 'Open trash folder', trashConfirm: 'Empty this session’s FloatNote trash? This cannot be undone.',
        deleteConfirm: 'Move this card to the trash?', deleteTitle: 'Delete', pin: 'Pin', unpin: 'Unpin', rename: 'Rename', openFile: 'Open with default app',
        reveal: 'Show in file manager', copyImage: 'Copy image', copyPath: 'Copy path', copyMarkdown: 'Copy Markdown', preview: 'Open preview', edit: 'Edit note',
        noteTitle: 'Title', save: 'Save', saved: 'Saved', editTab: 'Edit', previewTab: 'Preview', untitled: 'Untitled', placeholder: 'Write something… (Markdown)',
        dropHint: 'Release to add images', dragHint: 'Drag cards to change their order', onlyImages: 'Only image files are accepted: PNG, JPEG, GIF, WebP, BMP, AVIF.',
        pasteReject: 'The clipboard contains text or non-image content; paste image-only content.', copied: 'Copied', copyFailed: 'Copy failed', imported: 'image(s) added',
        deleted: 'Moved to trash', loadError: 'Could not load FloatNote data: ', retry: 'Retry', closeEditor: 'Close editor', closePreview: 'Close preview', unsaved: 'Unsaved',
        renamePrompt: 'New image file name (extension stays the same)', emptyTrashDone: 'Trash emptied', missing: 'file missing', saveFailed: 'Save failed: ',
        draftSaveFailed: 'Could not save the local draft. Check browser storage; your edits remain open in the editor.', draftRestored: 'Restored unsaved edits',
        pinOn: 'Pinned', pinOff: 'Unpinned', settingsTitle: 'FloatNote settings', openFolderFailed: 'Could not open folder: ', openFailed: 'Could not open: ', more: 'More',
        createdTime: 'Created', modifiedTime: 'Modified',
      },
    }
    const t = (key) => (STRINGS[ZH ? 'zh' : 'en'][key] ?? key)

    const MIN_MAIN_W = 380
    const MAX_MAIN_W = 800
    const MIN_MAIN_H = 340
    const MIN_CHILD_W = 300
    const MIN_CHILD_H = 220
    const FAB = 48
    const EDGE = 12
    const DEFAULT_NOTE_W = 360
    const DEFAULT_NOTE_H = 320
    const DEFAULT_IMAGE_W = 320
    const DEFAULT_IMAGE_H = 260

    function num(value, fallback) {
      const n = Number(value)
      return Number.isFinite(n) ? n : fallback
    }

    function clampMain(rect, vw, vh) {
      const maxW = Math.max(0, vw - 16)
      const maxH = Math.max(0, vh - 16)
      const w = Math.min(Math.max(num(rect && rect.w, 380), Math.min(MIN_MAIN_W, maxW)), Math.min(MAX_MAIN_W, maxW))
      const h = Math.min(Math.max(num(rect && rect.h, 560), Math.min(MIN_MAIN_H, maxH)), Math.min(900, maxH))
      const x = Math.min(Math.max(num(rect && rect.x, vw - w - 20), 8), Math.max(8, vw - w - 8))
      const y = Math.min(Math.max(num(rect && rect.y, (vh - h) / 2), 8), Math.max(8, vh - h - 8))
      return { x, y, w, h }
    }

    function clampFab(pos, vw, vh) {
      const maxX = Math.max(0, vw - FAB - EDGE)
      const maxY = Math.max(0, vh - FAB - EDGE)
      const minX = Math.min(EDGE, maxX)
      const minY = Math.min(EDGE, maxY)
      const x = Math.min(Math.max(num(pos && pos.x, vw - FAB - EDGE), minX), maxX)
      const y = Math.min(Math.max(num(pos && pos.y, vh - FAB - EDGE), minY), maxY)
      return { x, y }
    }

    function clampChild(rect, vw, vh) {
      const maxW = Math.max(0, vw - 16)
      const maxH = Math.max(0, vh - 16)
      const w = Math.min(Math.max(num(rect.w, 460), Math.min(MIN_CHILD_W, maxW)), maxW)
      const h = Math.min(Math.max(num(rect.h, 420), Math.min(MIN_CHILD_H, maxH)), maxH)
      const x = Math.min(Math.max(num(rect.x, 24), 8), Math.max(8, vw - w - 8))
      const y = Math.min(Math.max(num(rect.y, 24), 8), Math.max(8, vh - h - 8))
      return { x, y, w, h }
    }

    function defaultWindow(vw, vh) {
      const w = Math.min(390, Math.max(300, vw - 24))
      const h = Math.min(570, Math.max(340, vh - 24))
      return clampMain({ x: vw - w - 20, y: Math.round((vh - h) / 2), w, h }, vw, vh)
    }

    function defaultFab(vw, vh) {
      return clampFab({ x: vw - FAB - EDGE, y: vh - FAB - EDGE }, vw, vh)
    }

    function clampValue(value, min, max) {
      return Math.min(Math.max(value, min), Math.max(min, max))
    }

    function keepNearestEdge(rect, prevW, prevH, nextW, nextH, width, height) {
      const dw = nextW - prevW
      const dh = nextH - prevH
      const centerX = rect.x + width / 2
      const centerY = rect.y + height / 2
      return {
        ...rect,
        x: centerX <= prevW / 2 ? rect.x : rect.x + dw,
        y: centerY <= prevH / 2 ? rect.y : rect.y + dh,
      }
    }

    function resizeRect(start, dir, dx, dy, kind, vw, vh) {
      const isMain = kind === 'main'
      const maxW = isMain ? Math.min(MAX_MAIN_W, Math.max(0, vw - 16)) : Math.max(0, vw - 16)
      const maxH = isMain ? Math.min(900, Math.max(0, vh - 16)) : Math.max(0, vh - 16)
      const minW = Math.min(isMain ? MIN_MAIN_W : MIN_CHILD_W, maxW)
      const minH = Math.min(isMain ? MIN_MAIN_H : MIN_CHILD_H, maxH)
      const margin = 8
      let x = start.x
      let y = start.y
      let w = start.w
      let h = start.h
      const right = start.x + start.w
      const bottom = start.y + start.h
      if (dir.includes('e')) {
        const limit = Math.max(minW, Math.min(maxW, vw - margin - x))
        w = clampValue(start.w + dx, minW, limit)
      } else if (dir.includes('w')) {
        const limit = Math.max(minW, Math.min(maxW, right - margin))
        w = clampValue(start.w - dx, minW, limit)
        x = right - w
      }
      if (dir.includes('s')) {
        const limit = Math.max(minH, Math.min(maxH, vh - margin - y))
        h = clampValue(start.h + dy, minH, limit)
      } else if (dir.includes('n')) {
        const limit = Math.max(minH, Math.min(maxH, bottom - margin))
        h = clampValue(start.h - dy, minH, limit)
        y = bottom - h
      }
      return isMain ? clampMain({ x, y, w, h }, vw, vh) : clampChild({ x, y, w, h }, vw, vh)
    }

    function resizeHandles(onStart) {
      return ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw'].map((dir) => h('div', {
        key: `resize-${dir}`,
        className: `fn-resize-handle fn-resize-${dir}`,
        title: '调整大小',
        onPointerDown: onStart(dir),
      }))
    }

    function pointerDrag(event, onMove, onEnd) {
      if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return
      event.preventDefault()
      event.stopPropagation()
      const target = event.currentTarget
      const pointerId = event.pointerId
      try {
        if (target && target.setPointerCapture && pointerId !== undefined) target.setPointerCapture(pointerId)
      } catch {}
      const sx = event.clientX
      const sy = event.clientY
      let last = { dx: 0, dy: 0 }
      let finished = false
      const finish = (cancelled) => {
        if (finished) return
        finished = true
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', cancel)
        window.removeEventListener('blur', blur)
        if (target && target.removeEventListener) target.removeEventListener('lostpointercapture', lost)
        try {
          if (target && target.hasPointerCapture && pointerId !== undefined && target.hasPointerCapture(pointerId)) {
            target.releasePointerCapture(pointerId)
          }
        } catch {}
        if (!cancelled && onEnd) onEnd(last.dx, last.dy)
      }
      const move = (ev) => {
        if (pointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== pointerId) return
        if (ev.pointerType === 'mouse' && ev.buttons === 0) { finish(true); return }
        last = { dx: ev.clientX - sx, dy: ev.clientY - sy }
        onMove(last.dx, last.dy)
      }
      const up = (ev) => {
        if (pointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== pointerId) return
        finish(false)
      }
      const cancel = (ev) => {
        if (pointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== pointerId) return
        finish(true)
      }
      const blur = () => finish(true)
      const lost = () => finish(true)
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', cancel)
      window.addEventListener('blur', blur)
      if (target && target.addEventListener) target.addEventListener('lostpointercapture', lost)
    }

    function esc(value) {
      return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))
    }

    function inlineMarkdown(text) {
      let s = esc(text)
      s = s.replace(/`([^`\n]+)`/g, (_, code) => `<code>${code}</code>`)
      s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g,
        (_, label, url) => `<a href="${url}" target="_blank" rel="noreferrer noopener">${label}</a>`)
      s = s.replace(/\*\*([^\n*]+)\*\*/g, '<strong>$1</strong>')
      s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
      return s
    }

    function renderMarkdown(source) {
      const lines = String(source || '').replace(/\r\n/g, '\n').split('\n')
      let html = []
      let paragraph = []
      let listType = null
      let listItems = []
      let quoteLines = []
      let codeLines = null
      let codeLang = ''

      const flushParagraph = () => {
        if (paragraph.length) {
          html.push(`<p>${paragraph.map(inlineMarkdown).join('<br/>')}</p>`)
          paragraph = []
        }
      }
      const flushList = () => {
        if (listType && listItems.length) {
          html.push(`<${listType}>${listItems.map((item) => `<li>${inlineMarkdown(item)}</li>`).join('')}</${listType}>`)
        }
        listType = null
        listItems = []
      }
      const flushQuote = () => {
        if (quoteLines.length) {
          html.push(`<blockquote>${quoteLines.map(inlineMarkdown).join('<br/>')}</blockquote>`)
          quoteLines = []
        }
      }
      const flushAll = () => { flushParagraph(); flushList(); flushQuote() }

      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i]
        const fence = /^```(.*)$/.exec(line)
        if (fence) {
          if (codeLines !== null) {
            html.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`)
            codeLines = null
            codeLang = ''
          } else {
            flushAll()
            codeLines = []
            codeLang = fence[1].trim()
          }
          continue
        }
        if (codeLines !== null) { codeLines.push(line); continue }
        if (!line.trim()) { flushAll(); continue }
        const heading = /^(#{1,6})\s+(.*)$/.exec(line)
        if (heading) {
          flushAll()
          const level = heading[1].length
          html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`)
          continue
        }
        const quote = /^\s*>\s?(.*)$/.exec(line)
        if (quote) {
          flushParagraph(); flushList()
          quoteLines.push(quote[1])
          continue
        }
        const unordered = /^\s*[-*+]\s+(.*)$/.exec(line)
        const ordered = /^\s*\d+[.)]\s+(.*)$/.exec(line)
        if (unordered || ordered) {
          flushParagraph(); flushQuote()
          const type = unordered ? 'ul' : 'ol'
          if (listType !== type) { flushList(); listType = type }
          listItems.push((unordered || ordered)[1])
          continue
        }
        flushList(); flushQuote()
        paragraph.push(line)
      }
      flushAll()
      if (codeLines !== null) html.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`)
      if (codeLang) html = html // keeps the variable meaningful for future syntax highlighting
      return html.join('')
    }

    function MarkdownView({ children, className }) {
      return h('div', { className: `fn-md ${className || ''}`, dangerouslySetInnerHTML: { __html: renderMarkdown(children) } })
    }

    function dataUrlToBlob(dataUrl) {
      const comma = dataUrl.indexOf(',')
      const meta = dataUrl.slice(0, comma)
      const mime = (/^data:([^;]+)/.exec(meta) || [])[1] || 'application/octet-stream'
      const binary = atob(dataUrl.slice(comma + 1))
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
      return new Blob([bytes], { type: mime })
    }

    async function blobToPng(blob) {
      if (blob.type === 'image/png') return blob
      let width = 0
      let height = 0
      let draw = null
      if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(blob)
        width = bitmap.width; height = bitmap.height
        draw = (ctx) => ctx.drawImage(bitmap, 0, 0)
      } else {
        const url = URL.createObjectURL(blob)
        try {
          const image = await new Promise((resolve, reject) => {
            const img = new Image()
            img.onload = () => resolve(img)
            img.onerror = () => reject(new Error('Image decode failed'))
            img.src = url
          })
          width = image.naturalWidth; height = image.naturalHeight
          draw = (ctx) => ctx.drawImage(image, 0, 0)
        } finally { URL.revokeObjectURL(url) }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width; canvas.height = height
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas unavailable')
      draw(context)
      return await new Promise((resolve, reject) => canvas.toBlob((out) => out ? resolve(out) : reject(new Error('PNG conversion failed')), 'image/png'))
    }

    function fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const value = String(reader.result || '')
          resolve(value.slice(value.indexOf(',') + 1))
        }
        reader.onerror = () => reject(new Error('File read failed'))
        reader.readAsDataURL(file)
      })
    }

    function draftKey(sessionId, id) {
      return `floatnote:draft:${sessionId}:${id}`
    }

    function writeDraft(sessionId, id, ed) {
      try {
        if (typeof localStorage === 'undefined') return false
        localStorage.setItem(draftKey(sessionId, id), JSON.stringify({
          title: String(ed.title || ''), body: String(ed.body || ''), savedAt: Date.now(),
        }))
        return true
      } catch { return false }
    }

    function readDraft(sessionId, id) {
      try {
        if (typeof localStorage === 'undefined') return null
        const raw = localStorage.getItem(draftKey(sessionId, id))
        if (!raw) return null
        const draft = JSON.parse(raw)
        if (!draft || typeof draft.title !== 'string' || typeof draft.body !== 'string') return null
        return draft
      } catch { return null }
    }

    function removeDraft(sessionId, id, title, body) {
      try {
        if (typeof localStorage === 'undefined') return
        if (title !== undefined) {
          const current = readDraft(sessionId, id)
          if (current && (current.title !== title || current.body !== body)) return
        }
        localStorage.removeItem(draftKey(sessionId, id))
      } catch {}
    }

    async function makeThumbnailBlob(file) {
      const maxSide = 240
      let source = null
      let width = 0
      let height = 0
      let cleanup = null
      try {
        if (typeof createImageBitmap === 'function') {
          source = await createImageBitmap(file)
          width = source.width; height = source.height
          cleanup = () => { if (source && source.close) source.close() }
        } else {
          const url = URL.createObjectURL(file)
          try {
            source = await new Promise((resolve, reject) => {
              const image = new Image()
              image.onload = () => resolve(image)
              image.onerror = () => reject(new Error('Image decode failed'))
              image.src = url
            })
          } finally { URL.revokeObjectURL(url) }
          width = source.naturalWidth; height = source.naturalHeight
        }
        if (!width || !height || typeof document === 'undefined') return null
        const scale = Math.min(1, maxSide / Math.max(width, height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(width * scale))
        canvas.height = Math.max(1, Math.round(height * scale))
        const context = canvas.getContext('2d')
        if (!context) return null
        context.drawImage(source, 0, 0, canvas.width, canvas.height)
        return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      } catch { return null } finally { if (cleanup) cleanup() }
    }

    function TimeIcon({ kind }) {
      if (kind === 'created') {
        return h('svg', {
          className: 'fn-time-icon', viewBox: '0 0 16 16', width: 12, height: 12, fill: 'none',
          stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
        }, [
          h('rect', { key: 'box', x: 2, y: 3.2, width: 12, height: 10.8, rx: 1.6 }),
          h('path', { key: 'ticks', d: 'M5 1.6v3.2M11 1.6v3.2M2 6.6h12' }),
        ])
      }
      return h('svg', {
        className: 'fn-time-icon', viewBox: '0 0 16 16', width: 12, height: 12, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, [
        h('path', { key: 'body', d: 'M11.6 2.1l2.3 2.3-7.7 7.7-3 .7.7-3z' }),
        h('path', { key: 'line', d: 'M9.9 3.9l2.3 2.3' }),
      ])
    }

    function TimeInfo({ createdAt, updatedAt, t, className }) {
      const rows = [
        { key: 'created', kind: 'created', value: createdAt, label: t('createdTime') },
        { key: 'updated', kind: 'updated', value: updatedAt || createdAt, label: t('modifiedTime') },
      ]
      return h('div', { className }, rows.map((row) => {
        const text = formatTime(row.value)
        return h('span', {
          key: row.key,
          className: 'fn-time',
          title: `${row.label} ${text}`,
          'aria-label': `${row.label}：${text}`,
        }, [
          h(TimeIcon, { key: 'icon', kind: row.kind }),
          h('span', { key: 'text', className: 'fn-time-text' }, text),
        ])
      }))
    }

    function SaveIcon() {
      return h('svg', {
        className: 'fn-save-icon', viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, [
        h('path', { key: 'outline', d: 'M3 2.5h8l2 2v9H3z' }),
        h('path', { key: 'slot', d: 'M5 2.5v4h6v-4M5 13.5V9.5h6v4' }),
      ])
    }

    function EditorWindow({ ed, viewport, t, createdAt, updatedAt, isFront, onChange, onRect, onResizeEnd, onFocus, onSave, onClose }) {
      const [tab, setTab] = useState('edit')
      const startRect = useRef(null)
      const startDrag = (event) => {
        const target = event.target
        if (target && target.closest && target.closest('button,input,textarea,select,label,a,[contenteditable="true"],.fn-editor-pane,.fn-resize-handle')) return
        const start = { x: ed.x, y: ed.y, w: ed.w, h: ed.h }
        startRect.current = start
        pointerDrag(event, (dx, dy) => {
          const next = clampChild({ ...start, x: start.x + dx, y: start.y + dy }, viewport.w, viewport.h)
          onRect(next)
        })
      }
      const startResize = (dir) => (event) => {
        const start = { x: ed.x, y: ed.y, w: ed.w, h: ed.h }
        let last = start
        pointerDrag(event, (dx, dy) => {
          last = resizeRect(start, dir, dx, dy, 'child', viewport.w, viewport.h)
          onRect(last)
        }, () => { if (onResizeEnd) onResizeEnd(last.w, last.h) })
      }
      return h('div', {
        className: `fn-child fn-editor${isFront ? ' is-front' : ''}`,
        style: { left: ed.x, top: ed.y, width: ed.w, height: ed.h, zIndex: 10000 + ed.z },
        onPointerDownCapture: onFocus,
        onPointerDown: startDrag,
      }, [
        h('div', {
          key: 'head',
          className: 'fn-child-head',
          title: '拖动窗口',
        }, [
          h('span', { key: 'title', className: 'fn-child-title' }, ed.title || t('untitled')),
          ed.dirty ? h('span', { key: 'dirty', className: 'fn-dirty', title: t('unsaved') }, '●') : null,
          h('button', { key: 'save', className: 'fn-icon', title: t('save'), 'aria-label': t('save'), onPointerDown: (e) => e.stopPropagation(), onClick: onSave }, h(SaveIcon)),
          h('button', { key: 'close', className: 'fn-icon fn-icon-close', title: t('closeEditor'), 'aria-label': t('closeEditor'), onPointerDown: (e) => e.stopPropagation(), onClick: onClose }, [
            h('span', { key: 'esc', className: 'fn-esc' }, 'ESC'),
            h('span', { key: 'cross' }, '✕'),
          ]),
        ]),
        h(TimeInfo, { key: 'meta', className: 'fn-times fn-child-meta', createdAt, updatedAt, t }),
        h('div', { key: 'tabs', className: 'fn-tabs' }, [
          h('button', { key: 'edit', className: `fn-tab ${tab === 'edit' ? 'is-active' : ''}`, onClick: () => setTab('edit') }, t('editTab')),
          h('button', { key: 'preview', className: `fn-tab ${tab === 'preview' ? 'is-active' : ''}`, onClick: () => setTab('preview') }, t('previewTab')),
        ]),
        tab === 'edit'
          ? h('div', { key: 'edit', className: 'fn-editor-pane' }, [
              h('input', {
                key: 'title',
                className: 'fn-title-input',
                value: ed.title,
                placeholder: t('noteTitle'),
                'aria-label': t('noteTitle'),
                onChange: (e) => onChange({ title: e.target.value, dirty: true }),
              }),
              h('textarea', {
                key: 'body',
                className: 'fn-body-input',
                value: ed.body,
                placeholder: t('placeholder'),
                spellCheck: false,
                onChange: (e) => onChange({ body: e.target.value, dirty: true }),
              }),
            ])
          : h('div', { key: 'preview', className: 'fn-editor-pane fn-preview-pane' }, h(MarkdownView, { children: ed.body || '' })),
        ...resizeHandles(startResize),
      ])
    }

    function PreviewWindow({ win, viewport, t, createdAt, updatedAt, isFront, onRect, onResizeEnd, onFocus, onClose, onRename }) {
      const startDrag = (event) => {
        const target = event.target
        if (target && target.closest && target.closest('button,input,textarea,select,label,a,[contenteditable="true"],.fn-image-stage,.fn-resize-handle')) return
        const start = { x: win.x, y: win.y, w: win.w, h: win.h }
        pointerDrag(event, (dx, dy) => onRect(clampChild({ ...start, x: start.x + dx, y: start.y + dy }, viewport.w, viewport.h)))
      }
      const startResize = (dir) => (event) => {
        const start = { x: win.x, y: win.y, w: win.w, h: win.h }
        let last = start
        pointerDrag(event, (dx, dy) => {
          last = resizeRect(start, dir, dx, dy, 'child', viewport.w, viewport.h)
          onRect(last)
        }, () => { if (onResizeEnd) onResizeEnd(last.w, last.h) })
      }
      return h('div', {
        className: `fn-child fn-preview-window${isFront ? ' is-front' : ''}`,
        style: { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: 10000 + win.z },
        onPointerDownCapture: onFocus,
        onPointerDown: startDrag,
      }, [
        h('div', {
          key: 'head',
          className: 'fn-child-head',
        }, [
          h('span', { key: 'title', className: 'fn-child-title' }, win.title),
          h('button', { key: 'rename', className: 'fn-icon', title: t('rename'), onPointerDown: (e) => e.stopPropagation(), onClick: onRename }, '✎'),
          h('button', { key: 'close', className: 'fn-icon fn-icon-close', title: t('closePreview'), 'aria-label': t('closePreview'), onPointerDown: (e) => e.stopPropagation(), onClick: onClose }, [
            h('span', { key: 'esc', className: 'fn-esc' }, 'ESC'),
            h('span', { key: 'cross' }, '✕'),
          ]),
        ]),
        h(TimeInfo, { key: 'meta', className: 'fn-times fn-child-meta', createdAt, updatedAt, t }),
        h('div', { key: 'body', className: 'fn-image-stage' },
          win.src ? h('img', { src: win.src, alt: win.title, className: 'fn-full-image' }) : h('span', { className: 'fn-muted' }, '…')),
        ...resizeHandles(startResize),
      ])
    }

    function LazyThumb({ src, title, error, onVisible, onRetry, onAspect, t }) {
      const ref = useRef(null)
      const seen = useRef(false)
      const callbacks = useRef({ onVisible, onAspect })
      callbacks.current = { onVisible, onAspect }
      useEffect(() => {
        const node = ref.current
        if (!node || seen.current) return undefined
        if (typeof IntersectionObserver === 'undefined') {
          seen.current = true
          callbacks.current.onVisible()
          return undefined
        }
        const observer = new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          seen.current = true
          observer.disconnect()
          callbacks.current.onVisible()
        }, { root: null, rootMargin: '120px' })
        observer.observe(node)
        return () => observer.disconnect()
      }, [])
      if (src) {
        return h('div', { ref, className: 'fn-image-wrap' }, h('img', {
          className: 'fn-image', src, alt: title, draggable: false,
          onLoad: (event) => {
            const img = event.currentTarget
            if (!img.naturalWidth || !img.naturalHeight) return
            if (callbacks.current.onAspect) callbacks.current.onAspect(img.naturalHeight / img.naturalWidth)
          },
        }))
      }
      if (error) {
        return h('div', { ref, className: 'fn-image-wrap fn-image-error' }, [
          h('span', { key: 'msg' }, '!'),
          h('button', {
            key: 'retry', className: 'fn-btn', title: t('retry'),
            onPointerDown: (event) => event.stopPropagation(),
            onClick: (event) => { event.stopPropagation(); onRetry() },
          }, t('retry')),
        ])
      }
      return h('div', { ref, className: 'fn-image-wrap' }, h('span', { className: 'fn-image-placeholder' }, '…'))
    }

    function FloatNoteApp({ sessionId, ready, api }) {
      const [viewport, setViewport] = useState({ w: typeof window === 'undefined' ? 1200 : window.innerWidth, h: typeof window === 'undefined' ? 800 : window.innerHeight })
      const [host, setHost] = useState(null)
      const [snap, setSnap] = useState(null)
      const [win, setWin] = useState(defaultWindow(viewport.w, viewport.h))
      const [fab, setFab] = useState(defaultFab(viewport.w, viewport.h))
      const [open, setOpen] = useState(false)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState('')
      const [notice, setNotice] = useState('')
      const [selectedId, setSelectedId] = useState(null)
      const [editors, setEditors] = useState([])
      const [previews, setPreviews] = useState([])
      const [activeChild, setActiveChild] = useState(null)
      const [imageSrcs, setImageSrcs] = useState({})
      const [imageThumbs, setImageThumbs] = useState({})
      const [imageErrors, setImageErrors] = useState({})
      const [imageAspects, setImageAspects] = useState({})
      const [dragOver, setDragOver] = useState(false)
      const [menu, setMenu] = useState(null)
      const [renameDialog, setRenameDialog] = useState(null)
      const noticeTimer = useRef(null)
      const editorsRef = useRef([])
      const previewsRef = useRef([])
      const imageSrcsRef = useRef({})
      const imageThumbsRef = useRef({})
      const snapRef = useRef(null)
      const sessionIdRef = useRef(sessionId)
      const mutationSeqRef = useRef(0)
      const appliedMutationRef = useRef(0)
      const savePromises = useRef(new Map())
      const draftNotifiedRef = useRef(new Set())
      const emergencyEditsRef = useRef(new Map())
      const deletingIds = useRef(new Set())
      const loadingImages = useRef(new Map())
      const dragCardId = useRef(null)
      const zRef = useRef(10)
      const initialised = useRef(false)
      const anchorRef = useRef(null)
      const hostRef = useRef(null)
      const chatRectRef = useRef({ left: 0, top: 0, width: viewport.w, height: viewport.h })
      const lastViewportRef = useRef(null)
      const resizeSaveTimer = useRef(null)
      const winRef = useRef(win)
      const fabRef = useRef(fab)
      const loadSeqRef = useRef(0)
      const retryLoadRef = useRef(null)
      const closeEditorRef = useRef(null)
      const menuRef = useRef(null)
      const renameDialogRef = useRef(null)
      const activeChildRef = useRef(null)
      const errorRef = useRef('')

      editorsRef.current = editors
      previewsRef.current = previews
      activeChildRef.current = activeChild
      imageSrcsRef.current = imageSrcs
      imageThumbsRef.current = imageThumbs
      sessionIdRef.current = sessionId
      snapRef.current = snap
      winRef.current = win
      fabRef.current = fab
      menuRef.current = menu
      renameDialogRef.current = renameDialog
      errorRef.current = error
      const vw = viewport.w
      const vh = viewport.h

      const notify = (message) => {
        setNotice(message)
        if (noticeTimer.current) clearTimeout(noticeTimer.current)
        noticeTimer.current = setTimeout(() => setNotice(''), 3500)
      }

      function persistDraft(targetSession, id, ed) {
        const key = draftKey(targetSession, id)
        const saved = writeDraft(targetSession, id, ed)
        if (saved) {
          draftNotifiedRef.current.delete(key)
          const emergency = emergencyEditsRef.current.get(key)
          if (emergency && emergency.title === String(ed.title || '') && emergency.body === String(ed.body || '')) {
            emergencyEditsRef.current.delete(key)
          }
        }
        return saved
      }

      function notifyDraftFailure(targetSession, id) {
        const key = draftKey(targetSession, id)
        if (draftNotifiedRef.current.has(key)) return
        draftNotifiedRef.current.add(key)
        notify(t('draftSaveFailed'))
      }

      function rememberEmergencyEdit(targetSession, id, ed) {
        const key = draftKey(targetSession, id)
        const existing = emergencyEditsRef.current.get(key)
        const rev = Number(ed.rev) || 0
        const title = String(ed.title || '')
        const body = String(ed.body || '')
        const current = sessionIdRef.current === targetSession ? editorsRef.current.find((candidate) => candidate.id === id) : null
        if (current && (Number(current.rev) || 0) > rev) return
        if (existing && (Number(existing.rev) || 0) > rev) return
        if (existing && (Number(existing.rev) || 0) === rev && (existing.title !== title || existing.body !== body)) return
        emergencyEditsRef.current.set(key, {
          title, body, rev, dirty: true,
        })
      }

      async function rpcFor(targetSession, req) {
        await ready
        const result = await api.rpc(JSON.stringify({ ...req, sessionId: targetSession }))
        if (!result || !result.ok) throw new Error((result && result.error && result.error.message) || 'FloatNote host unavailable')
        let envelope
        try { envelope = JSON.parse(result.value) } catch { throw new Error('Invalid FloatNote response') }
        if (!envelope.ok) throw new Error(envelope.error || 'FloatNote request failed')
        return envelope.data
      }

      function rpc(req) {
        return rpcFor(sessionId, req)
      }

      async function requestMutation(targetSession, req) {
        const guard = ++mutationSeqRef.current
        const data = await rpcFor(targetSession, req)
        if (sessionIdRef.current === targetSession && guard >= appliedMutationRef.current) {
          appliedMutationRef.current = guard
          snapRef.current = data
          setSnap(data)
        }
        return data
      }

      function mutate(req) {
        return requestMutation(sessionId, req)
      }

      function applySnapshotData(data) {
        snapRef.current = data
        setSnap(data)
        const dims = {
          w: chatRectRef.current.width || vw,
          h: chatRectRef.current.height || vh,
        }
        const nextWin = clampMain(data.settings.window || defaultWindow(dims.w, dims.h), dims.w, dims.h)
        const nextFab = clampFab(data.settings.button || defaultFab(dims.w, dims.h), dims.w, dims.h)
        winRef.current = nextWin
        fabRef.current = nextFab
        setWin(nextWin)
        setFab(nextFab)
        setError('')
        setLoading(false)
        initialised.current = true
      }

      async function loadSnapshot() {
        const seq = ++loadSeqRef.current
        setLoading(true)
        setError('')
        // A restored session can briefly be visible in the composer before the host
        // has it in ctx.sessions. Retry that narrow window instead of flashing an error.
        for (let attempt = 0; attempt < 12; attempt += 1) {
          try {
            const data = await rpcFor(sessionId, { op: 'snapshot' })
            if (seq !== loadSeqRef.current) return
            applySnapshotData(data)
            return
          } catch (err) {
            if (seq !== loadSeqRef.current) return
            const message = String(err && err.message ? err.message : err)
            const transient = message.includes('The DSH session is no longer open') || message.includes('A DSH session is required')
            if (transient && attempt < 11) {
              await new Promise((resolve) => setTimeout(resolve, 250 + Math.min(attempt, 6) * 100))
              if (seq !== loadSeqRef.current) return
              continue
            }
            snapRef.current = null
            setSnap(null)
            setError(message)
            setLoading(false)
            return
          }
        }
      }
      retryLoadRef.current = loadSnapshot

      const mutateRef = useRef(mutate)
      mutateRef.current = mutate

      useEffect(() => {
        const anchor = anchorRef.current
        if (!anchor) return
        // The composer dock itself is also marked with data-phase, so
        // closest('[data-phase]') can land on the composer instead of the
        // conversation root. Pick the nearest data-phase ancestor that owns
        // the conversation header (the app's window drag region), so the
        // overlay starts below the title bar and drags stay inside it.
        let chat = document.body
        for (let node = anchor.parentElement; node && node !== document.body; node = node.parentElement) {
          if (node.matches && node.matches('[data-phase]') && node.querySelector('header[data-window-drag]')) {
            chat = node
            break
          }
        }
        if (chat === document.body) {
          chat = Array.from(document.querySelectorAll('[data-phase]')).find((node) =>
            node.querySelector('header[data-window-drag]')) || document.body
        }
        const el = document.createElement('div')
        el.className = 'fn-host'
        chat.appendChild(el)
        hostRef.current = el
        setHost(el)
        lastViewportRef.current = null
        const update = () => {
          const header = chat === document.body ? null : chat.querySelector('header[data-window-drag]')
          const rect = chat === document.body ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight } : chat.getBoundingClientRect()
          const contentTop = rect.top + (chat === document.body ? 0 : (chat.clientTop || 0))
          const contentHeight = chat === document.body ? window.innerHeight : (chat.clientHeight || rect.height)
          const headerBottom = header ? Math.max(0, Math.min(contentHeight, header.getBoundingClientRect().bottom - contentTop)) : 0
          el.style.top = `${headerBottom}px`
          const hostRect = el.getBoundingClientRect()
          const width = Math.max(0, el.clientWidth || rect.width)
          const height = Math.max(0, el.clientHeight || (rect.height - headerBottom))
          if (width <= 0 || height <= 0) return
          const v = { w: width, h: height }
          const previous = lastViewportRef.current
          const firstValid = !previous || previous.w <= 0 || previous.h <= 0
          const resized = !firstValid && (previous.w !== v.w || previous.h !== v.h)
          lastViewportRef.current = v
          chatRectRef.current = { left: hostRect.left, top: hostRect.top, width, height }
          setViewport(v)
          const settings = snapRef.current && snapRef.current.settings
          const nextWin = firstValid && !(settings && settings.window)
            ? defaultWindow(v.w, v.h)
            : clampMain(resized
                ? keepNearestEdge(winRef.current, previous.w, previous.h, v.w, v.h, winRef.current.w, winRef.current.h)
                : winRef.current, v.w, v.h)
          const nextFab = firstValid && !(settings && settings.button)
            ? defaultFab(v.w, v.h)
            : clampFab(resized
                ? keepNearestEdge(fabRef.current, previous.w, previous.h, v.w, v.h, FAB, FAB)
                : fabRef.current, v.w, v.h)
          winRef.current = nextWin
          fabRef.current = nextFab
          setWin(nextWin)
          setFab(nextFab)
          const adjustChild = (item) => {
            const anchored = resized ? keepNearestEdge(item, previous.w, previous.h, v.w, v.h, item.w, item.h) : item
            return { ...anchored, ...clampChild(anchored, v.w, v.h) }
          }
          setEditors((list) => list.map(adjustChild))
          setPreviews((list) => list.map(adjustChild))
          setMenu((current) => current ? {
            ...current,
            x: Math.max(8, Math.min(current.x, v.w - 210)),
            y: Math.max(8, Math.min(current.y, v.h - 320)),
          } : null)
          if (resized) {
            if (resizeSaveTimer.current) clearTimeout(resizeSaveTimer.current)
            resizeSaveTimer.current = setTimeout(() => {
              mutateRef.current({ op: 'setSettings', window: winRef.current, button: fabRef.current }).catch(() => {})
            }, 180)
          }
        }
        update()
        let observer = null
        if (chat !== document.body && typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(update)
          observer.observe(chat, { box: 'border-box' })
          const header = chat.querySelector('header[data-window-drag]')
          if (header) observer.observe(header, { box: 'border-box' })
        }
        window.addEventListener('resize', update)
        return () => {
          window.removeEventListener('resize', update)
          if (observer) observer.disconnect()
          if (resizeSaveTimer.current) {
            clearTimeout(resizeSaveTimer.current)
            resizeSaveTimer.current = null
          }
          el.remove()
          hostRef.current = null
          setHost(null)
        }
      }, [sessionId])

      useEffect(() => {
        initialised.current = false
        snapRef.current = null
        setSnap(null)
        setLoading(true)
        setError('')
        setEditors([])
        setPreviews([])
        deactivateChild()
        setImageSrcs({})
        setImageThumbs({})
        setImageErrors({})
        setImageAspects({})
        setSelectedId(null)
        setMenu(null)
        loadSnapshot()
        return () => {
          flushDirtySession(sessionId)
          loadSeqRef.current += 1
        }
      }, [sessionId])

      useEffect(() => {
        const dirty = editors.filter((ed) => ed.dirty && !deletingIds.current.has(ed.id))
        if (!dirty.length) return undefined
        const timers = dirty.map((ed) => setTimeout(() => saveEditorFor(sessionId, ed.id), 1200))
        return () => timers.forEach((timer) => clearTimeout(timer))
      }, [editors, sessionId])

      useEffect(() => {
        const dirty = editors.filter((ed) => ed.dirty && !deletingIds.current.has(ed.id))
        if (!dirty.length) return undefined
        const timer = setTimeout(() => {
          for (const ed of dirty) {
            if (!persistDraft(sessionId, ed.id, ed)) notifyDraftFailure(sessionId, ed.id)
          }
        }, 350)
        return () => clearTimeout(timer)
      }, [editors, sessionId])

      useEffect(() => {
        const flushDrafts = () => flushDirtySession(sessionId)
        window.addEventListener('beforeunload', flushDrafts)
        window.addEventListener('pagehide', flushDrafts)
        return () => {
          window.removeEventListener('beforeunload', flushDrafts)
          window.removeEventListener('pagehide', flushDrafts)
        }
      }, [sessionId])

      useEffect(() => {
        if (!open) return undefined
        const onPaste = (event) => {
          const active = activeChildRef.current
          if (!active || active.kind !== 'main') return
          const data = event.clipboardData
          if (!data) return
          const items = Array.from(data.items || [])
          if (!items.length) return
          const files = []
          for (const item of items) {
            if (item.kind !== 'file' || !String(item.type || '').startsWith('image/')) continue
            const file = item.getAsFile()
            if (file) files.push(file)
          }
          if (!files.length) {
            notify(t('pasteReject'))
            event.preventDefault()
            event.stopPropagation()
            return
          }
          event.preventDefault()
          event.stopPropagation()
          addFilesRef.current(files)
        }
        window.addEventListener('paste', onPaste, true)
        return () => window.removeEventListener('paste', onPaste, true)
      }, [open, sessionId])

      useEffect(() => {
        if (!selectedId) return undefined
        const onKey = (event) => {
          if (!(event.ctrlKey || event.metaKey) || String(event.key).toLowerCase() !== 'c') return
          const target = event.target
          if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)) return
          const item = (snapRef.current && snapRef.current.items || []).find((candidate) => candidate.id === selectedId)
          if (!item || item.type !== 'image') return
          event.preventDefault()
          copyImageRef.current(item.id)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [selectedId, sessionId])

      useEffect(() => {
        if (!menu) return undefined
        const close = (event) => {
          if (event.target && event.target.closest && event.target.closest('.fn-menu')) return
          setMenu(null)
        }
        window.addEventListener('pointerdown', close, true)
        return () => window.removeEventListener('pointerdown', close, true)
      }, [menu])

      useEffect(() => {
        if (!open) return
        const message = errorRef.current
        if (!message) return
        if (!message.includes('The DSH session is no longer open') && !message.includes('A DSH session is required')) return
        retryLoadRef.current && retryLoadRef.current()
      }, [open])

      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || event.isComposing || event.keyCode === 229) return
          if (renameDialogRef.current) {
            event.preventDefault()
            event.stopPropagation()
            setRenameDialog(null)
            return
          }
          if (menuRef.current) {
            event.preventDefault()
            event.stopPropagation()
            setMenu(null)
            return
          }
          const active = activeChildRef.current
          if (!active) return
          event.preventDefault()
          event.stopPropagation()
          if (active.kind === 'main') {
            closeMain()
            return
          }
          if (active.kind === 'editor') {
            const editor = editorsRef.current.find((candidate) => candidate.id === active.id)
            if (editor) closeEditorRef.current(editor.id)
            else deactivateChild()
          } else if (active.kind === 'preview') {
            const preview = previewsRef.current.find((candidate) => candidate.id === active.id)
            if (preview) {
              setPreviews((list) => list.filter((item) => item.id !== preview.id))
              deactivateChild()
            } else {
              deactivateChild()
            }
          }
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
      }, [])

      useEffect(() => {
        const onPointerDown = (event) => {
          const target = event.target
          if (target && target.closest && target.closest('.fn-win,.fn-child,.fn-menu,.fn-dialog-backdrop,.fn-dialog')) return
          deactivateChild()
        }
        const onFocusIn = (event) => {
          const target = event.target
          if (target && target.closest && target.closest('.fn-win,.fn-child,.fn-menu,.fn-dialog-backdrop,.fn-dialog')) return
          deactivateChild()
        }
        window.addEventListener('pointerdown', onPointerDown, true)
        window.addEventListener('focusin', onFocusIn, true)
        return () => {
          window.removeEventListener('pointerdown', onPointerDown, true)
          window.removeEventListener('focusin', onFocusIn, true)
        }
      }, [])

      useEffect(() => {
        const active = activeChild
        if (!active || active.kind === 'main') return
        const exists = active.kind === 'editor'
          ? editors.some((editor) => editor.id === active.id)
          : previews.some((preview) => preview.id === active.id)
        if (!exists) deactivateChild()
      }, [editors, previews, activeChild])

      useEffect(() => {
        if (!open) deactivateChildIf('main', null)
      }, [open])

      useEffect(() => () => {
        if (noticeTimer.current) clearTimeout(noticeTimer.current)
      }, [])

      const items = (snap && snap.items) || []
      const sortMode = (snap && snap.settings && snap.settings.sortMode) || 'manual'

      function activateChild(kind, id) {
        const next = { kind, id }
        activeChildRef.current = next
        setActiveChild(next)
      }
      function activateMain() {
        activateChild('main', null)
      }
      function closeMain() {
        setOpen(false)
        deactivateChildIf('main', null)
      }
      function deactivateChild() {
        activeChildRef.current = null
        setActiveChild(null)
      }
      function deactivateChildIf(kind, id) {
        const active = activeChildRef.current
        if (active && active.kind === kind && active.id === id) deactivateChild()
      }
      function frontEditor(id) {
        activateChild('editor', id)
        setEditors((list) => list.map((ed) => ed.id === id ? { ...ed, z: ++zRef.current } : ed))
      }
      function frontPreview(id) {
        activateChild('preview', id)
        setPreviews((list) => list.map((item) => item.id === id ? { ...item, z: ++zRef.current } : item))
      }
      function childPosition(count, width, height) {
        const offset = Math.min(count, 8) * 24
        return {
          x: Math.round((vw - width) / 2 + offset),
          y: Math.round((vh - height) / 2 + offset),
        }
      }

      function openEditorItem(item, title, body, dirty, rev = 0) {
        const saved = (snapRef.current && snapRef.current.settings && snapRef.current.settings.itemSizes || {})[item.id]
        const w = saved && Number(saved.w) > 0 ? Number(saved.w) : DEFAULT_NOTE_W
        const h = saved && Number(saved.h) > 0 ? Number(saved.h) : DEFAULT_NOTE_H
        setEditors((list) => {
          if (list.some((ed) => ed.id === item.id)) return list
          const pos = childPosition(list.length + previewsRef.current.length, w, h)
          const rect = clampChild({ x: pos.x, y: pos.y, w, h }, vw, vh)
          return [...list, { id: item.id, title, body, ...rect, dirty, rev, z: ++zRef.current }]
        })
        activateChild('editor', item.id)
      }

      async function openNote(item, prefetched) {
        if (editorsRef.current.some((ed) => ed.id === item.id)) { frontEditor(item.id); return }
        const targetSession = sessionIdRef.current
        const emergency = emergencyEditsRef.current.get(draftKey(targetSession, item.id))
        if (emergency) {
          emergencyEditsRef.current.delete(draftKey(targetSession, item.id))
          openEditorItem(item, emergency.title, emergency.body, true, Number(emergency.rev) || 0)
          notify(t('draftRestored'))
          return
        }
        const draft = readDraft(targetSession, item.id)
        if (draft) {
          openEditorItem(item, draft.title, draft.body, true)
          return
        }
        if (prefetched) {
          openEditorItem(item, prefetched.title !== undefined ? prefetched.title : item.title, prefetched.body || '', false)
          return
        }
        try {
          const data = await rpcFor(targetSession, { op: 'getNote', id: item.id })
          if (sessionIdRef.current !== targetSession) return
          openEditorItem(item, data && data.title !== undefined ? data.title : item.title, data && data.body ? data.body : '', false)
        } catch (err) {
          if (sessionIdRef.current === targetSession) notify(t('openFailed') + String(err && err.message ? err.message : err))
        }
      }

      async function loadImage(id, variant = 'full', force = false) {
        const targetSession = sessionIdRef.current
        const key = `${targetSession}:${variant}:${id}`
        if (!force) {
          const cached = variant === 'thumbnail' ? imageThumbsRef.current[id] : imageSrcsRef.current[id]
          if (cached) return cached
          const pending = loadingImages.current.get(key)
          if (pending) return pending
        }
        let promise
        promise = (async () => {
          try {
            const data = await rpcFor(targetSession, { op: 'getImage', id, variant })
            if (!data || !data.dataUrl) throw new Error('Empty image response')
            if (sessionIdRef.current === targetSession) {
              if (variant === 'thumbnail') setImageThumbs((prev) => ({ ...prev, [id]: data.dataUrl }))
              else setImageSrcs((prev) => ({ ...prev, [id]: data.dataUrl }))
              setImageErrors((prev) => {
                if (!(id in prev)) return prev
                const next = { ...prev }
                delete next[id]
                return next
              })
            }
            return data.dataUrl
          } catch (err) {
            if (sessionIdRef.current === targetSession) {
              setImageErrors((prev) => ({ ...prev, [id]: String(err && err.message ? err.message : err) }))
            }
            throw err
          } finally {
            if (loadingImages.current.get(key) === promise) loadingImages.current.delete(key)
          }
        })()
        loadingImages.current.set(key, promise)
        return promise
      }

      async function openImage(item) {
        if (previewsRef.current.some((p) => p.id === item.id)) { frontPreview(item.id); return }
        const targetSession = sessionIdRef.current
        try {
          let src = imageSrcsRef.current[item.id]
          if (!src) src = await loadImage(item.id, 'full')
          if (sessionIdRef.current !== targetSession) return
          if (previewsRef.current.some((p) => p.id === item.id)) { frontPreview(item.id); return }
          const saved = (snapRef.current && snapRef.current.settings && snapRef.current.settings.itemSizes || {})[item.id]
          const w = saved && Number(saved.w) > 0 ? Number(saved.w) : DEFAULT_IMAGE_W
          const h = saved && Number(saved.h) > 0 ? Number(saved.h) : DEFAULT_IMAGE_H
          setPreviews((list) => {
            const pos = childPosition(list.length + editorsRef.current.length, w, h)
            const rect = clampChild({ x: pos.x, y: pos.y, w, h }, vw, vh)
            return [...list, { id: item.id, title: item.title, src, ...rect, z: ++zRef.current }]
          })
          activateChild('preview', item.id)
        } catch (err) { notify(String(err && err.message ? err.message : err)) }
      }

      function updateEditor(id, patch) {
        const contentChanged = Object.prototype.hasOwnProperty.call(patch, 'title') || Object.prototype.hasOwnProperty.call(patch, 'body')
        setEditors((list) => list.map((ed) => ed.id === id
          ? { ...ed, ...patch, ...(contentChanged ? { rev: (Number(ed.rev) || 0) + 1 } : {}) }
          : ed))
      }

      async function saveEditorFor(targetSession, id, edOverride) {
        const key = `${targetSession}:${id}`
        const previous = savePromises.current.get(key)
        let promise
        promise = (async () => {
          if (previous) {
            try { await previous } catch {}
          }
          const source = (sessionIdRef.current === targetSession
            ? editorsRef.current.find((candidate) => candidate.id === id)
            : null) || edOverride
          if (!source || !source.dirty || deletingIds.current.has(id)) return true
          const title = String(source.title || '')
          const body = String(source.body || '')
          const rev = Number(source.rev) || 0
          const draftSaved = persistDraft(targetSession, id, { ...source, title, body, rev })
          try {
            await requestMutation(targetSession, { op: 'saveNote', id, title, body })
            removeDraft(targetSession, id, title, body)
            const emergencyKey = draftKey(targetSession, id)
            const emergency = emergencyEditsRef.current.get(emergencyKey)
            if (emergency && emergency.title === title && emergency.body === body) {
              emergencyEditsRef.current.delete(emergencyKey)
            }
            draftNotifiedRef.current.delete(draftKey(targetSession, id))
            if (sessionIdRef.current === targetSession) {
              setEditors((list) => list.map((candidate) => {
                if (candidate.id !== id) return candidate
                const changed = candidate.title !== title || candidate.body !== body
                return changed ? candidate : { ...candidate, dirty: false }
              }))
            }
            if (!draftSaved) notify(t('saved'))
            return true
          } catch (err) {
            const message = String(err && err.message ? err.message : err)
            if (!draftSaved) {
              rememberEmergencyEdit(targetSession, id, { ...source, title, body, rev })
              draftNotifiedRef.current.add(draftKey(targetSession, id))
              notify(t('saveFailed') + message + ' · ' + t('draftSaveFailed'))
            } else {
              notify(t('saveFailed') + message)
            }
            return false
          }
        })()
        savePromises.current.set(key, promise)
        promise.finally(() => {
          if (savePromises.current.get(key) === promise) savePromises.current.delete(key)
        })
        return promise
      }

      function saveEditor(id) {
        return saveEditorFor(sessionIdRef.current, id)
      }
      const saveEditorRef = useRef(saveEditor)
      saveEditorRef.current = saveEditor

      function flushDirtySession(targetSession) {
        const dirty = editorsRef.current.filter((ed) => ed.dirty && !deletingIds.current.has(ed.id))
        for (const ed of dirty) {
          if (!persistDraft(targetSession, ed.id, ed)) {
            rememberEmergencyEdit(targetSession, ed.id, ed)
            notifyDraftFailure(targetSession, ed.id)
          }
          saveEditorFor(targetSession, ed.id, ed).catch(() => {})
        }
      }

      async function closeEditor(id) {
        const targetSession = sessionIdRef.current
        for (let attempt = 0; attempt < 3; attempt += 1) {
          const ed = editorsRef.current.find((candidate) => candidate.id === id)
          if (!ed) {
            if (sessionIdRef.current === targetSession) deactivateChildIf('editor', id)
            return
          }
          if (!ed.dirty) break
          const saved = await saveEditorFor(targetSession, id)
          if (!saved) return
          if (sessionIdRef.current !== targetSession) return
          const again = editorsRef.current.find((candidate) => candidate.id === id)
          if (!again || !again.dirty) break
          if (attempt === 2) return
        }
        if (sessionIdRef.current !== targetSession) return
        setEditors((list) => list.filter((candidate) => candidate.id !== id))
        deactivateChildIf('editor', id)
      }
      closeEditorRef.current = closeEditor

      async function addFiles(files) {
        const list = Array.from(files || [])
        if (!list.length) return
        if (list.some((file) => !String(file.type || '').startsWith('image/'))) {
          notify(t('onlyImages'))
          return
        }
        let added = 0
        for (const file of list) {
          try {
            const dataBase64 = await fileToBase64(file)
            let thumbnailBase64
            const thumb = await makeThumbnailBlob(file)
            if (thumb) thumbnailBase64 = await fileToBase64(thumb)
            await mutate({ op: 'addImage', name: file.name || 'image', mime: file.type, dataBase64, thumbnailBase64 })
            added += 1
          } catch (err) {
            notify(String(err && err.message ? err.message : err))
            break
          }
        }
        if (added) notify(`${added} ${t('imported')}`)
      }
      const addFilesRef = useRef(addFiles)
      addFilesRef.current = addFiles

      async function copyImage(id) {
        let src = imageSrcsRef.current[id]
        try {
          if (!src) src = await loadImage(id, 'full')
          const blob = await dataUrlToBlob(src)
          const png = await blobToPng(blob)
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
          notify(t('copied'))
        } catch (err) {
          if (!src) { notify(t('copyFailed')); return }
          try {
            await copyImageWithSelection(src)
            notify(t('copied'))
          } catch { notify(t('copyFailed')) }
        }
      }
      const copyImageRef = useRef(copyImage)
      copyImageRef.current = copyImage

      async function copyImageWithSelection(src) {
        const holder = document.createElement('div')
        holder.contentEditable = 'true'
        holder.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none'
        const image = document.createElement('img')
        image.src = src
        holder.appendChild(image)
        document.body.appendChild(holder)
        const selection = window.getSelection()
        let previous = null
        try {
          if (selection && selection.rangeCount > 0) previous = selection.getRangeAt(0).cloneRange()
          if (!image.complete) {
            await new Promise((resolve, reject) => {
              image.onload = resolve
              image.onerror = () => reject(new Error('Image load failed'))
            })
          }
          if (!selection) throw new Error('Selection unavailable')
          const range = document.createRange()
          range.selectNode(image)
          selection.removeAllRanges()
          selection.addRange(range)
          if (!document.execCommand('copy')) throw new Error('Copy command rejected')
        } finally {
          holder.remove()
          if (selection) {
            selection.removeAllRanges()
            if (previous) selection.addRange(previous)
          }
        }
      }

      async function writeClipboardText(text) {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text)
            return
          }
        } catch {}
        const area = document.createElement('textarea')
        area.value = text
        area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'
        document.body.appendChild(area)
        const selection = window.getSelection()
        const previous = selection && selection.rangeCount > 0 ? selection.getRangeAt(0).cloneRange() : null
        try {
          area.select()
          if (!document.execCommand('copy')) throw new Error('Copy command rejected')
        } finally {
          area.remove()
          if (selection) {
            selection.removeAllRanges()
            if (previous) selection.addRange(previous)
          }
        }
      }

      async function copyPath(item) {
        try { await writeClipboardText(item.path); notify(t('copied')) } catch { notify(t('copyFailed')) }
      }

      async function copyMarkdown(item) {
        try {
          const editor = editorsRef.current.find((candidate) => candidate.id === item.id)
          let title = editor ? editor.title : item.title
          let body = editor ? editor.body : null
          if (body === null) {
            const data = await rpcFor(sessionIdRef.current, { op: 'getNote', id: item.id })
            title = data && data.title !== undefined ? data.title : title
            body = data && data.body ? data.body : ''
          }
          await writeClipboardText(`${title ? `# ${title}\n\n` : ''}${body}`)
          notify(t('copied'))
        } catch { notify(t('copyFailed')) }
      }

      function renameImage(item) {
        setRenameDialog({ id: item.id, value: imageBaseName(item.title) })
      }

      async function submitRename() {
        const dialog = renameDialogRef.current
        if (!dialog) return
        const name = dialog.value.trim()
        if (!name) return
        try {
          const data = await mutate({ op: 'renameItem', id: dialog.id, name })
          const updated = data.items.find((candidate) => candidate.id === dialog.id)
          if (updated) setPreviews((list) => list.map((p) => p.id === updated.id ? { ...p, title: updated.title } : p))
          setRenameDialog(null)
        } catch (err) { notify(String(err && err.message ? err.message : err)) }
      }

      async function removeItem(item) {
        if (!window.confirm(t('deleteConfirm'))) return
        deletingIds.current.add(item.id)
        try {
          await mutate({ op: 'deleteItem', id: item.id })
          setEditors((list) => list.filter((ed) => ed.id !== item.id))
          setPreviews((list) => list.filter((p) => p.id !== item.id))
          deactivateChildIf('editor', item.id)
          deactivateChildIf('preview', item.id)
          setImageSrcs((prev) => { const next = { ...prev }; delete next[item.id]; return next })
          setImageThumbs((prev) => { const next = { ...prev }; delete next[item.id]; return next })
          setImageErrors((prev) => { const next = { ...prev }; delete next[item.id]; return next })
          removeDraft(sessionIdRef.current, item.id)
          emergencyEditsRef.current.delete(draftKey(sessionIdRef.current, item.id))
          draftNotifiedRef.current.delete(draftKey(sessionIdRef.current, item.id))
          if (selectedId === item.id) setSelectedId(null)
          notify(t('deleted'))
        } catch (err) { notify(String(err && err.message ? err.message : err)) }
        deletingIds.current.delete(item.id)
      }

      async function togglePin(item) {
        try { await mutate({ op: 'pinItem', id: item.id, pinned: !item.pinned }) }
        catch (err) { notify(String(err && err.message ? err.message : err)) }
      }

      async function persistWindow(rect) {
        try { await mutate({ op: 'setSettings', window: rect }) } catch {}
      }

      async function persistButton(pos) {
        try { await mutate({ op: 'setSettings', button: pos }) } catch {}
      }

      async function persistItemSize(id, w, h) {
        try { await mutate({ op: 'setSettings', itemSize: { id, w, h } }) } catch {}
      }

      async function reorder(ids) {
        try { await mutate({ op: 'reorder', ids }) } catch (err) { notify(String(err && err.message ? err.message : err)) }
      }

      async function emptyTrash() {
        if (!window.confirm(t('trashConfirm'))) return
        try { await rpc({ op: 'emptyTrash' }); notify(t('emptyTrashDone')) }
        catch (err) { notify(String(err && err.message ? err.message : err)) }
      }

      async function openTrash() {
        try { await rpc({ op: 'openTrash' }) }
        catch (err) { notify(t('openFolderFailed') + String(err && err.message ? err.message : err)) }
      }

      async function openItem(item, reveal) {
        try { await rpc({ op: reveal ? 'revealItem' : 'openItem', id: item.id }) }
        catch (err) { notify(t('openFailed') + String(err && err.message ? err.message : err)) }
      }

      const startMainDrag = (event) => {
        const target = event.target
        if (target && target.closest && target.closest('button,input,textarea,select,label,a,[contenteditable="true"],.fn-card,.fn-resize-handle')) return
        if (target && target.closest && target.closest('.fn-feed')) {
          const feed = target.closest('.fn-feed')
          const rect = feed.getBoundingClientRect()
          const scrollbarZone = Math.max(feed.offsetWidth - feed.clientWidth, 14)
          if (feed.scrollHeight > feed.clientHeight && event.clientX >= rect.right - scrollbarZone) return
        }
        const start = { ...win }
        let last = start
        pointerDrag(event, (dx, dy) => {
          last = clampMain({ ...start, x: start.x + dx, y: start.y + dy }, vw, vh)
          setWin(last)
        }, () => {
          const snapped = { ...last }
          if (snapped.x <= 22) snapped.x = 12
          if (snapped.x + snapped.w >= vw - 22) snapped.x = vw - snapped.w - 12
          if (snapped.y <= 22) snapped.y = 12
          const bounded = clampMain(snapped, vw, vh)
          setWin(bounded)
          persistWindow(bounded)
        })
      }

      const startMainResize = (dir) => (event) => {
        const start = { ...win }
        let last = start
        pointerDrag(event, (dx, dy) => {
          last = resizeRect(start, dir, dx, dy, 'main', vw, vh)
          setWin(last)
        }, () => persistWindow(last))
      }

      const startFabDrag = (event) => {
        const start = { ...fab }
        let last = start
        let moved = false
        pointerDrag(event, (dx, dy) => {
          if (Math.abs(dx) + Math.abs(dy) > 4) moved = true
          if (!moved) return
          last = clampFab({ x: start.x + dx, y: start.y + dy }, vw, vh)
          setFab(last)
        }, () => {
          if (!moved) {
            setOpen((value) => !value)
            return
          }
          const snapped = { ...last }
          if (snapped.x <= 24) snapped.x = 12
          if (snapped.x + FAB >= vw - 24) snapped.x = vw - FAB - 12
          if (snapped.y <= 24) snapped.y = 12
          if (snapped.y + FAB >= vh - 24) snapped.y = vh - FAB - 12
          const bounded = clampFab(snapped, vw, vh)
          setFab(bounded)
          persistButton(bounded)
        })
      }

      const onWindowDrop = (event) => {
        event.preventDefault()
        setDragOver(false)
        const files = Array.from((event.dataTransfer && event.dataTransfer.files) || [])
        if (files.length) addFilesRef.current(files)
      }

      const onCardDrop = (event, targetId) => {
        const files = Array.from((event.dataTransfer && event.dataTransfer.files) || [])
        if (files.length) { onWindowDrop(event); return }
        event.preventDefault()
        event.stopPropagation()
        const sourceId = dragCardId.current
        dragCardId.current = null
        if (!sourceId || sourceId === targetId) return
        const ids = items.map((item) => item.id)
        const from = ids.indexOf(sourceId)
        const to = ids.indexOf(targetId)
        if (from < 0 || to < 0) return
        const [moved] = ids.splice(from, 1)
        ids.splice(to, 0, moved)
        reorder(ids)
      }

      const renderCard = (item) => {
        const isImage = item.type === 'image'
        const thumb = isImage ? imageThumbs[item.id] : null
        return h('div', {
          key: item.id,
          className: `fn-card ${selectedId === item.id ? 'is-selected' : ''}`,
          draggable: true,
          onPointerDown: () => setSelectedId(item.id),
          onDragStart: (event) => {
            dragCardId.current = item.id
            if (event.dataTransfer) { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.id) }
          },
          onDragEnd: () => { dragCardId.current = null },
          onDragOver: (event) => { if (event.dataTransfer && Array.from(event.dataTransfer.types || []).includes('text/plain')) event.preventDefault() },
          onDrop: (event) => onCardDrop(event, item.id),
          onContextMenu: (event) => {
            event.preventDefault()
            const rect = hostRef.current ? hostRef.current.getBoundingClientRect() : { left: 0, top: 0 }
            setMenu({
              kind: 'item',
              id: item.id,
              x: Math.max(8, Math.min(event.clientX - rect.left, vw - 210)),
              y: Math.max(8, Math.min(event.clientY - rect.top, vh - 320)),
            })
          },
          onClick: () => { if (isImage) openImage(item); else openNote(item) },
        }, [
          h('div', { key: 'top', className: 'fn-card-top' }, [
            h('span', { key: 'type', className: 'fn-type' }, isImage ? '🖼' : '📄'),
            h('span', { key: 'title', className: 'fn-card-title', title: item.title }, item.missing ? `${item.title} · ${t('missing')}` : item.title),
            item.pinned ? h('span', { key: 'pin', className: 'fn-pin', title: t('pinOn') }, '📌') : null,
            h('button', {
              key: 'actions', className: 'fn-card-more', title: t('more'), 'aria-label': t('more'),
              onPointerDown: (e) => e.stopPropagation(),
              onClick: (e) => {
                e.stopPropagation()
                const rect = hostRef.current ? hostRef.current.getBoundingClientRect() : { left: 0, top: 0 }
                if (menuRef.current && menuRef.current.kind === 'item' && menuRef.current.id === item.id) {
                  setMenu(null)
                  return
                }
                setMenu({
                  kind: 'item',
                  id: item.id,
                  x: Math.max(8, Math.min(e.clientX - rect.left - 160, vw - 210)),
                  y: Math.max(8, Math.min(e.clientY - rect.top + 8, vh - 320)),
                })
              },
            }, '⋯'),
          ]),
          isImage
            ? h(LazyThumb, {
                key: 'image',
                src: thumb,
                title: item.title,
                error: imageErrors[item.id],
                t,
                onVisible: () => { loadImage(item.id, 'thumbnail').catch(() => {}) },
                onRetry: () => { loadImage(item.id, 'thumbnail', true).catch(() => {}) },
                onAspect: (aspect) => setImageAspects((prev) => prev[item.id] === aspect ? prev : { ...prev, [item.id]: aspect }),
              })
            : h('div', { key: 'body', className: 'fn-card-body' }, item.excerpt || item.body || ''),
          h(TimeInfo, { key: 'meta', className: 'fn-times fn-meta', createdAt: item.createdAt, updatedAt: item.updatedAt, t }),
        ])
      }

      const CARD_WIDTH = 172
      const CARD_GAP = 10
      const columnCount = Math.max(1, Math.floor((Math.max(0, win.w - 22) + CARD_GAP) / (CARD_WIDTH + CARD_GAP)))
      const columns = Array.from({ length: columnCount }, () => [])
      const columnHeights = Array(columnCount).fill(0)
      const estimateCardHeight = (item) => {
        if (item.type === 'image') {
          const aspect = imageAspects[item.id]
          const imageHeight = aspect ? Math.min(340, (CARD_WIDTH - 22) * aspect) : 180
          return imageHeight + 86
        }
        const text = item.excerpt || item.body || ''
        return 84 + Math.min(4, Math.max(1, Math.ceil(text.length / 18))) * 18
      }
      for (const item of items) {
        let target = 0
        for (let i = 1; i < columnCount; i++) if (columnHeights[i] < columnHeights[target]) target = i
        columns[target].push(item)
        columnHeights[target] += estimateCardHeight(item) + CARD_GAP
      }

      const fabButton = h('button', {
        key: 'fab',
        className: 'fn-fab',
        style: { left: fab.x, top: fab.y },
        title: t('open'),
        'aria-label': t('open'),
        'aria-expanded': open,
        onPointerDown: startFabDrag,
        onClick: (event) => { if (event.detail === 0) setOpen((value) => !value) },
      }, '📝')

      const main = open ? h('section', {
        key: 'main',
        className: `fn-win${dragOver ? ' is-dragover' : ''}${activeChild && activeChild.kind === 'main' ? ' is-front' : ''}`,
        style: { left: win.x, top: win.y, width: win.w, height: win.h },
        role: 'region',
        'aria-label': t('title'),
        onPointerDownCapture: () => activateMain(),
        onPointerDown: startMainDrag,
        onDragOver: (event) => {
          const types = event.dataTransfer && event.dataTransfer.types ? Array.from(event.dataTransfer.types) : []
          if (!types.includes('Files')) return
          event.preventDefault()
          if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
          setDragOver(true)
        },
        onDragLeave: (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragOver(false) },
        onDrop: onWindowDrop,
      }, [
        h('header', { key: 'header', className: 'fn-head' }, [
          h('button', { key: 'new', className: 'fn-btn', onClick: () => createNote() }, `＋ ${t('newNote')}`),
          h('label', { key: 'sort', className: 'fn-sort' }, [
            h('select', {
              key: 'sel',
              value: sortMode,
              'aria-label': t('sortLabel'),
              onChange: (event) => mutate({ op: 'setSettings', sortMode: event.target.value }).catch((err) => notify(String(err && err.message ? err.message : err))),
            }, [
              h('option', { key: 'createdAsc', value: 'createdAsc' }, t('sortCreatedAsc')),
              h('option', { key: 'createdDesc', value: 'createdDesc' }, t('sortCreatedDesc')),
              h('option', { key: 'updatedAsc', value: 'updatedAsc' }, t('sortUpdatedAsc')),
              h('option', { key: 'updatedDesc', value: 'updatedDesc' }, t('sortUpdatedDesc')),
              h('option', { key: 'manual', value: 'manual' }, t('sortManual')),
            ]),
          ]),
          h('div', { key: 'spacer', className: 'fn-head-spacer' }),
          h('button', {
            key: 'settings', className: 'fn-icon fn-head-more', title: t('settings'), 'aria-label': t('settings'),
            onPointerDown: (e) => e.stopPropagation(),
            onClick: (e) => {
              e.stopPropagation()
              if (menuRef.current && menuRef.current.kind === 'settings') {
                setMenu(null)
                return
              }
              const hostRect = hostRef.current ? hostRef.current.getBoundingClientRect() : { left: 0, top: 0 }
              const buttonRect = e.currentTarget.getBoundingClientRect()
              setMenu({
                kind: 'settings',
                x: Math.max(8, Math.min(buttonRect.right - hostRect.left - 190, vw - 198)),
                y: Math.max(8, Math.min(buttonRect.bottom - hostRect.top + 6, vh - 96)),
              })
            },
          }, '⋯'),
          h('button', { key: 'close', className: 'fn-icon fn-icon-close', title: t('close'), 'aria-label': t('close'), onPointerDown: (e) => e.stopPropagation(), onClick: closeMain }, [
            h('span', { key: 'esc', className: 'fn-esc' }, 'ESC'),
            h('span', { key: 'cross' }, '✕'),
          ]),
        ]),
        h('div', { key: 'feed', className: 'fn-feed' }, [
          loading ? h('div', { key: 'loading', className: 'fn-empty' }, '…') : null,
          !loading && error ? h('div', { key: 'error', className: 'fn-empty fn-error' }, [
            h('span', { key: 'msg' }, t('loadError') + error),
            h('button', { key: 'retry', className: 'fn-btn', onClick: () => retryLoadRef.current && retryLoadRef.current() }, t('retry')),
          ]) : null,
          !loading && !error && items.length === 0 ? h('div', { key: 'empty', className: 'fn-empty' }, t('empty')) : null,
          items.length > 0 ? h('div', { key: 'masonry', className: 'fn-masonry' }, columns.map((column, columnIndex) => h('div', {
            key: `column-${columnIndex}`,
            className: 'fn-column',
          }, column.map(renderCard)))) : null,
        ]),
        ...resizeHandles(startMainResize),
      ]) : null

      const editorNodes = editors.map((ed) => {
        const item = items.find((candidate) => candidate.id === ed.id)
        return h(EditorWindow, {
          key: `editor-${ed.id}`,
          ed,
          viewport: { w: vw, h: vh },
          t,
          createdAt: item && item.createdAt,
          updatedAt: item && item.updatedAt,
          isFront: !!activeChild && activeChild.kind === 'editor' && activeChild.id === ed.id,
          onFocus: () => frontEditor(ed.id),
          onChange: (patch) => updateEditor(ed.id, patch),
          onRect: (rect) => updateEditor(ed.id, rect),
          onResizeEnd: (w, h) => persistItemSize(ed.id, w, h),
          onSave: () => saveEditorRef.current(ed.id),
          onClose: () => closeEditor(ed.id),
        })
      })

      const previewNodes = previews.map((winItem) => {
        const item = items.find((candidate) => candidate.id === winItem.id)
        return h(PreviewWindow, {
          key: `preview-${winItem.id}`,
          win: { ...winItem, src: imageSrcs[winItem.id] || winItem.src },
          viewport: { w: vw, h: vh },
          t,
          createdAt: item && item.createdAt,
          updatedAt: item && item.updatedAt,
          isFront: !!activeChild && activeChild.kind === 'preview' && activeChild.id === winItem.id,
          onFocus: () => frontPreview(winItem.id),
          onRect: (rect) => setPreviews((list) => list.map((p) => p.id === winItem.id ? { ...p, ...rect } : p)),
          onResizeEnd: (w, h) => persistItemSize(winItem.id, w, h),
          onClose: () => {
            setPreviews((list) => list.filter((p) => p.id !== winItem.id))
            deactivateChildIf('preview', winItem.id)
          },
          onRename: () => item && renameImage(item),
        })
      })

      const menuNode = menu ? (() => {
        if (menu.kind === 'settings') {
          const settingsAction = (fn) => (event) => { event.stopPropagation(); setMenu(null); fn() }
          return h('div', { key: 'menu', className: 'fn-menu', style: { left: menu.x, top: menu.y } }, [
            h('button', { key: 'open-trash', className: 'fn-menu-item', onClick: settingsAction(openTrash) }, t('openTrash')),
            h('button', { key: 'empty', className: 'fn-menu-item fn-link-danger', onClick: settingsAction(emptyTrash) }, t('emptyTrash')),
          ])
        }
        const item = items.find((candidate) => candidate.id === menu.id)
        if (!item) return null
        const action = (fn) => (event) => { event.stopPropagation(); setMenu(null); fn(item) }
        const isImage = item.type === 'image'
        const specific = isImage
          ? [
              h('button', { key: 'view', className: 'fn-menu-item', onClick: action(openImage) }, t('preview')),
              h('button', { key: 'copy', className: 'fn-menu-item', onClick: action((it) => copyImageRef.current(it.id)) }, t('copyImage')),
              h('button', { key: 'rename', className: 'fn-menu-item', onClick: action(renameImage) }, t('rename')),
            ]
          : [
              h('button', { key: 'edit', className: 'fn-menu-item', onClick: action(openNote) }, t('edit')),
              h('button', { key: 'copy', className: 'fn-menu-item', onClick: action(copyMarkdown) }, t('copyMarkdown')),
            ]
        return h('div', { key: 'menu', className: 'fn-menu', style: { left: menu.x, top: menu.y } }, [
          ...specific,
          h('div', { key: 'sep1', className: 'fn-menu-sep' }),
          h('button', { key: 'pin', className: 'fn-menu-item', onClick: action(togglePin) }, item.pinned ? t('unpin') : t('pin')),
          h('button', { key: 'open', className: 'fn-menu-item', onClick: action((it) => openItem(it, false)) }, t('openFile')),
          h('button', { key: 'reveal', className: 'fn-menu-item', onClick: action((it) => openItem(it, true)) }, t('reveal')),
          h('button', { key: 'path', className: 'fn-menu-item', onClick: action(copyPath) }, t('copyPath')),
          h('div', { key: 'sep2', className: 'fn-menu-sep' }),
          h('button', { key: 'delete', className: 'fn-menu-item fn-link-danger', onClick: action(removeItem) }, t('deleteTitle')),
        ])
      })() : null

      const renameDialogNode = renameDialog ? h('div', {
        key: 'rename-dialog',
        className: 'fn-dialog-backdrop',
        onPointerDown: (event) => { if (event.target === event.currentTarget) setRenameDialog(null) },
      }, h('div', {
        className: 'fn-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('rename'),
        onPointerDown: (event) => event.stopPropagation(),
      }, [
        h('div', { key: 'title', className: 'fn-dialog-title' }, t('rename')),
        h('input', {
          key: 'input', className: 'fn-dialog-input', autoFocus: true,
          value: renameDialog.value, placeholder: t('renamePrompt'), 'aria-label': t('renamePrompt'),
          onChange: (event) => setRenameDialog((cur) => cur ? { ...cur, value: event.target.value } : cur),
          onKeyDown: (event) => {
            if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); submitRename() }
            else if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setRenameDialog(null) }
          },
        }),
        h('div', { key: 'actions', className: 'fn-dialog-actions' }, [
          h('button', { key: 'cancel', className: 'fn-btn', onClick: () => setRenameDialog(null) }, t('cancel')),
          h('button', { key: 'ok', className: 'fn-btn', onClick: submitRename }, t('save')),
        ]),
      ])) : null

      return h(React.Fragment, null,
        h('span', { key: 'anchor', ref: anchorRef, style: { display: 'none' }, 'aria-hidden': 'true' }),
        sessionId && host ? portal(h('div', { className: 'fn-root', style: { display: 'contents' } }, [
          h('style', { key: 'style' }, CSS),
          fabButton,
          main,
          ...editorNodes,
          ...previewNodes,
          menuNode,
          renameDialogNode,
          dragOver ? h('div', { key: 'dropoverlay', className: 'fn-drop-overlay' }, t('dropHint')) : null,
          notice ? h('div', { key: 'notice', className: 'fn-notice', role: 'status' }, notice) : null,
        ]), host) : null,
      )

      function createNote() {
        const targetSession = sessionIdRef.current
        const before = new Set(((snapRef.current && snapRef.current.items) || []).map((item) => item.id))
        mutate({ op: 'createNote', title: t('untitled'), body: '' }).then((next) => {
          if (sessionIdRef.current !== targetSession) return
          const created = next.items.find((item) => item.type === 'note' && !before.has(item.id))
          if (created) openNote(created, { title: created.title, body: '' })
        }).catch((err) => notify(String(err && err.message ? err.message : err)))
      }
    }

    function formatTime(value) {
      try {
        const date = new Date(value)
        if (Number.isNaN(date.getTime())) return ''
        return date.toLocaleString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      } catch { return '' }
    }

    function imageBaseName(value) {
      const text = String(value || '')
      const dot = text.lastIndexOf('.')
      return dot > 0 ? text.slice(0, dot) : text
    }

    function FloatNoteSlot(props) {
      const sid = props.sessionId || (props.session && (props.session.sessionId || props.session.id))
      if (!sid) return null
      return h(FloatNoteApp, { sessionId: String(sid), ready: props.ready, api: props.api })
    }

    function apply(ctx) {
      const contribution = {
        package: PKG,
        descriptors: [{
          id: `${PKG}#floatnote/rpc`,
          service: 'floatnote',
          namespace: 'floatnote',
          method: 'rpc',
          invocation: { kind: 'direct' },
          parameters: [{
            name: 'body',
            wire: 'body',
            source: 'json',
            codec: { mode: 'strict', typeSymbol: 'floatnote/body', create: () => ({}), jsonSchema: { type: 'string' } },
          }],
          result: { mode: 'src-json' },
        }],
      }
      const ready = Promise.resolve(ctx.remote.$mount(contribution)).then(() => {
        ctx.inject(['remote', 'remote.floatnote'], (callCtx) => {
          const api = callCtx.remote.floatnote
          ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
            name: 'conversation.composer.dock',
            id: PKG,
          }, (props) => h(FloatNoteSlot, { ...props, ready, api })))
        })
      }).catch((err) => {
        console.error('FloatNote: failed to mount remote RPC', err)
        throw err
      })
    }

    const CSS = `
.fn-host{position:absolute;inset:0;z-index:20;pointer-events:none;overflow:hidden;isolation:isolate}
.fn-root{display:contents}
.fn-fab{position:absolute;-webkit-app-region:no-drag;pointer-events:auto;width:48px;height:48px;border-radius:50%;border:1px solid var(--dsw-alias-border-l3,#d0d7de);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);box-shadow:0 6px 20px rgba(0,0,0,.16);z-index:9990;cursor:grab;font-size:21px;line-height:1;display:flex;align-items:center;justify-content:center;padding:0;touch-action:none;user-select:none}
.fn-fab:hover{background:var(--dsw-alias-interactive-bg-hover,#f3f4f6)}
.fn-fab:focus-visible,.fn-win button:focus-visible,.fn-win select:focus-visible,.fn-child button:focus-visible,.fn-menu button:focus-visible,.fn-child input:focus-visible,.fn-child textarea:focus-visible{outline:1px solid rgba(79,124,255,.55);outline:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4f7cff) 55%,transparent);outline-offset:1px}
.fn-win{position:absolute;-webkit-app-region:no-drag;pointer-events:auto;z-index:9980;display:flex;flex-direction:column;box-sizing:border-box;overflow:hidden;border-radius:14px;border:1px solid var(--dsw-alias-border-l3,#d0d7de);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);box-shadow:0 18px 55px rgba(0,0,0,.22);font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.fn-win.is-dragover{border-color:var(--dsw-alias-brand-primary,#4f7cff)}
.fn-head{flex:none;display:flex;align-items:center;gap:6px;padding:9px 10px;border-bottom:1px solid var(--dsw-alias-border-l3,#e5e7eb);cursor:grab;user-select:none;touch-action:none}
.fn-head-spacer{flex:1;min-width:0}
.fn-icon{width:28px;height:28px;flex:none;display:inline-flex;align-items:center;justify-content:center;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#57606a);border-radius:7px;cursor:pointer;font-size:13px;padding:0}
.fn-icon:hover{background:var(--dsw-alias-interactive-bg-hover,#f3f4f6)}
.fn-icon-close{width:auto;padding:0 7px;gap:4px}
.fn-esc{font-size:9.5px;font-weight:600;letter-spacing:.03em;line-height:1;opacity:.62}
.fn-btn{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;box-sizing:border-box;width:auto;height:28px;line-height:1.2;border:1px solid var(--dsw-alias-border-l3,#d0d7de);background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:var(--dsw-alias-label-primary,#1f2328);border-radius:8px;padding:0 10px;font-size:12px;cursor:pointer;white-space:nowrap}
.fn-btn:hover{background:var(--dsw-alias-interactive-bg-hover,#eef1f4)}
.fn-btn-danger{color:var(--dsw-alias-label-danger,#b42318)}
.fn-dialog-backdrop{position:absolute;inset:0;z-index:13000;pointer-events:auto;-webkit-app-region:no-drag;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center}
.fn-dialog{width:min(360px,calc(100% - 32px));box-sizing:border-box;border-radius:12px;border:1px solid var(--dsw-alias-border-l3,#d0d7de);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);box-shadow:0 18px 55px rgba(0,0,0,.28);padding:14px;display:flex;flex-direction:column;gap:10px}
.fn-dialog-title{font-size:13px;font-weight:600}
.fn-dialog-input{width:100%;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l3,#d0d7de);border-radius:8px;padding:7px 9px;font-size:13px;background:var(--dsw-alias-bg-layer-2,#fff);color:var(--dsw-alias-label-primary,#1f2328)}
.fn-dialog-actions{display:flex;justify-content:flex-end;gap:8px}
.fn-sort{display:flex;align-items:center;gap:5px;margin-left:0;font-size:12px;color:var(--dsw-alias-label-secondary,#57606a)}
.fn-sort select{max-width:128px;border:1px solid var(--dsw-alias-border-l3,#d0d7de);background:var(--dsw-alias-bg-layer-2,#fff);color:var(--dsw-alias-label-primary,#1f2328);border-radius:7px;padding:4px 5px;font-size:12px}
.fn-head-more{font-size:18px;line-height:1}
.fn-feed{flex:1;min-height:0;overflow-y:auto;padding:10px;box-sizing:border-box;cursor:grab}
.fn-masonry{display:flex;align-items:flex-start;justify-content:center;gap:10px;width:100%}
.fn-column{display:flex;flex-direction:column;gap:10px;flex:0 0 172px;width:172px;min-width:0}
.fn-empty{padding:34px 18px;text-align:center;color:var(--dsw-alias-label-secondary,#57606a);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:12px}
.fn-error{color:var(--dsw-alias-label-danger,#b42318)}
.fn-card{flex:none;box-sizing:border-box;width:172px;border:1px solid var(--dsw-alias-border-l3,#d0d7de);border-radius:10px;padding:10px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);cursor:pointer;position:relative;user-select:none}
.fn-card:hover{border-color:var(--dsw-alias-label-tertiary,#8c959f)}
.fn-card.is-selected{border-color:rgba(79,124,255,.45);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f7cff) 40%,var(--dsw-alias-border-l3,#d0d7de))}
.fn-card-top{display:flex;align-items:center;gap:6px;margin-bottom:6px;min-width:0}
.fn-type{flex:none;font-size:12px;opacity:.8}
.fn-card-title{flex:1;min-width:0;font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fn-pin{flex:none;font-size:12px}
.fn-card-more{flex:none;width:24px;height:24px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,#57606a);cursor:pointer;border-radius:6px;font-size:16px;line-height:1;padding:0}
.fn-card-more:hover{background:var(--dsw-alias-interactive-bg-hover,#eef1f4)}
.fn-image-wrap{width:100%;border-radius:8px;overflow:hidden;background:var(--dsw-alias-bg-layer-1,#fff);min-height:44px;display:flex;align-items:center;justify-content:center}
.fn-image{display:block;width:100%;height:auto;max-height:340px;object-fit:contain}
        .fn-image-placeholder{padding:18px;color:var(--dsw-alias-label-tertiary,#8c959f);font-size:12px}
        .fn-image-error{gap:6px;color:var(--dsw-alias-label-tertiary,#8c959f);font-size:12px}
.fn-card-body{margin-top:2px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-wrap;word-break:break-word;max-height:calc(4 * 1.45em);font:12px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--dsw-alias-label-secondary,#57606a);user-select:text}
.fn-meta{display:flex;flex-direction:column;align-items:flex-start;gap:3px;margin-top:8px;padding-top:6px;border-top:1px solid var(--dsw-alias-border-l3,#e5e7eb);font-size:11px;color:var(--dsw-alias-label-tertiary,#8c959f)}
.fn-times{min-width:0}
.fn-time{display:inline-flex;align-items:center;gap:4px;min-width:0;white-space:nowrap;font-variant-numeric:tabular-nums;line-height:1.35}
.fn-time-icon{flex:none;display:block;width:12px;height:12px;opacity:.9}
.fn-time-text{overflow:hidden;text-overflow:ellipsis}
.fn-child-meta{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:3px 12px;padding:5px 10px;border-bottom:1px solid var(--dsw-alias-border-l3,#e5e7eb);font-size:10.5px;color:var(--dsw-alias-label-tertiary,#8c959f);background:var(--dsw-alias-bg-layer-1,#fff)}
.fn-link{border:0;background:transparent;color:var(--dsw-alias-label-secondary,#57606a);font-size:11px;cursor:pointer;padding:1px 2px}
.fn-link:hover{text-decoration:underline}
.fn-link-danger{color:var(--dsw-alias-label-danger,#b42318)}
.fn-resize-handle{position:absolute;z-index:6;touch-action:none;background:transparent}
.fn-resize-n{left:10px;right:10px;top:0;height:8px;cursor:ns-resize}
.fn-resize-s{left:10px;right:10px;bottom:0;height:8px;cursor:ns-resize}
.fn-resize-e{right:0;top:10px;bottom:10px;width:8px;cursor:ew-resize}
.fn-resize-w{left:0;top:10px;bottom:10px;width:8px;cursor:ew-resize}
.fn-resize-ne{right:0;top:0;width:8px;height:8px;cursor:nesw-resize}
.fn-resize-nw{left:0;top:0;width:8px;height:8px;cursor:nwse-resize}
.fn-resize-se{right:0;bottom:0;width:8px;height:8px;cursor:nwse-resize}
.fn-resize-sw{left:0;bottom:0;width:8px;height:8px;cursor:nesw-resize}
.fn-child{position:absolute;-webkit-app-region:no-drag;pointer-events:auto;display:flex;flex-direction:column;box-sizing:border-box;overflow:hidden;border-radius:12px;border:1px solid var(--dsw-alias-border-l3,#d0d7de);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);box-shadow:0 16px 46px rgba(0,0,0,.24);font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.fn-child.is-front,.fn-win.is-front{border-color:rgba(79,124,255,.45);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f7cff) 40%,var(--dsw-alias-border-l3,#d0d7de))}
.fn-child-head{flex:none;display:flex;align-items:center;gap:5px;padding:8px 9px;border-bottom:1px solid var(--dsw-alias-border-l3,#e5e7eb);cursor:grab;user-select:none;touch-action:none;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.fn-child-title{flex:1;min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
.fn-dirty{color:var(--dsw-alias-brand-primary,#4f7cff);font-size:10px}
.fn-tabs{flex:none;display:flex;gap:2px;padding:5px 8px 0;border-bottom:1px solid var(--dsw-alias-border-l3,#e5e7eb)}
.fn-tab{border:0;background:transparent;color:var(--dsw-alias-label-secondary,#57606a);padding:6px 10px;font-size:12px;cursor:pointer;border-radius:7px 7px 0 0}
.fn-tab.is-active{color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f6f8fa);font-weight:600}
.fn-editor-pane{flex:1;min-height:0;display:flex;flex-direction:column;padding:8px;gap:7px;overflow:auto}
.fn-title-input{flex:none;border:1px solid var(--dsw-alias-border-l3,#d0d7de);border-radius:7px;padding:7px 8px;font-size:14px;font-weight:600;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);box-sizing:border-box;width:100%}
.fn-body-input{flex:1;min-height:120px;resize:none;border:1px solid var(--dsw-alias-border-l3,#d0d7de);border-radius:7px;padding:8px;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);box-sizing:border-box;width:100%}
.fn-preview-pane{user-select:text}
.fn-md{font-size:13px;line-height:1.55;word-break:break-word}
.fn-md h1{font-size:18px;margin:.5em 0 .35em}
.fn-md h2{font-size:16px;margin:.5em 0 .35em}
.fn-md h3,.fn-md h4,.fn-md h5,.fn-md h6{font-size:14px;margin:.5em 0 .3em}
.fn-md p{margin:.35em 0}
.fn-md ul,.fn-md ol{margin:.35em 0;padding-left:1.35em}
.fn-md blockquote{margin:.4em 0;padding:2px 9px;border-left:3px solid var(--dsw-alias-border-l3,#d0d7de);color:var(--dsw-alias-label-secondary,#57606a)}
.fn-md code{font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--dsw-alias-bg-layer-2,#eef1f4);padding:1px 4px;border-radius:4px}
.fn-md pre{margin:.4em 0;padding:8px;overflow:auto;background:var(--dsw-alias-bg-layer-2,#eef1f4);border-radius:7px}
.fn-md pre code{background:transparent;padding:0}
.fn-md a{color:var(--dsw-alias-brand-primary,#4f7cff)}
.fn-image-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;padding:8px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.fn-full-image{max-width:100%;max-height:100%;object-fit:contain;display:block}
.fn-muted{color:var(--dsw-alias-label-tertiary,#8c959f)}
.fn-menu{position:absolute;-webkit-app-region:no-drag;pointer-events:auto;z-index:12000;min-width:190px;padding:5px;border-radius:10px;border:1px solid var(--dsw-alias-border-l3,#d0d7de);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);box-shadow:0 12px 34px rgba(0,0,0,.24);display:flex;flex-direction:column;gap:1px}
.fn-menu-item{text-align:left;border:0;background:transparent;color:var(--dsw-alias-label-primary,#1f2328);padding:7px 10px;border-radius:6px;font-size:12px;cursor:pointer}
.fn-menu-item:hover{background:var(--dsw-alias-interactive-bg-hover,#f3f4f6)}
.fn-menu-sep{height:1px;margin:3px 4px;background:var(--dsw-alias-border-l3,#e5e7eb)}
.fn-drop-overlay{position:absolute;inset:0;z-index:13000;pointer-events:none;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-interactive-bg-hover,rgba(79,124,255,.10));color:var(--dsw-alias-brand-primary,#4f7cff);font-weight:700;font-size:16px}
.fn-notice{position:absolute;pointer-events:auto;left:50%;bottom:28px;transform:translateX(-50%);z-index:14000;max-width:min(600px,calc(100% - 32px));padding:8px 14px;border-radius:10px;background:var(--dsw-alias-bg-layer-1,#1f2328);color:var(--dsw-alias-label-primary,#fff);border:1px solid var(--dsw-alias-border-l3,#444);box-shadow:0 8px 30px rgba(0,0,0,.25);font:12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
@media (prefers-reduced-motion:no-preference){.fn-win,.fn-child,.fn-menu{animation:fn-in .16s ease-out}@keyframes fn-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}}
`

    return { inject: ['slots', 'remote'], apply }
  },
})
