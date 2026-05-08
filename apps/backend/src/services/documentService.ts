import { nanoid } from 'nanoid'
import { getDatabase } from '../database/db.js'
import type { DocumentMeta } from '@sumidoc/shared'

interface DbDoc {
  id: string
  title: string
  created_at: number
  updated_at: number
  share_token: string | null
}

const TITLE_MAX_LENGTH = 200

function toMeta(row: DbDoc, opts: { includeShareToken?: boolean } = {}): DocumentMeta {
  return {
    id: row.id,
    title: row.title,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    // share_token 仅在持有合法 token 的查询中暴露；列表接口隐藏只回 hasShare 标记
    hasShare: row.share_token != null,
    ...(opts.includeShareToken ? { shareToken: row.share_token } : {}),
  }
}

function normalizeTitle(input: unknown, fallback = '无标题'): string {
  const raw = typeof input === 'string' ? input : ''
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  return trimmed.slice(0, TITLE_MAX_LENGTH)
}

export function listDocuments(): DocumentMeta[] {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM documents ORDER BY updated_at DESC').all() as DbDoc[]
  return rows.map((r) => toMeta(r))
}

export function createDocument(title?: unknown): DocumentMeta {
  const db = getDatabase()
  const id = nanoid(10)
  const now = Date.now()
  const finalTitle = normalizeTitle(title)
  db.prepare('INSERT INTO documents (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)').run(
    id,
    finalTitle,
    now,
    now,
  )
  return { id, title: finalTitle, createdAt: now, updatedAt: now, hasShare: false }
}

export function renameDocument(id: string, rawTitle: unknown): string | null {
  const title = normalizeTitle(rawTitle, '')
  if (!title) return null
  const db = getDatabase()
  const result = db
    .prepare('UPDATE documents SET title = ?, updated_at = ? WHERE id = ?')
    .run(title, Date.now(), id)
  return result.changes > 0 ? title : null
}

export function deleteDocument(id: string): boolean {
  const db = getDatabase()
  const tx = db.transaction((docId: string) => {
    db.prepare('DELETE FROM yjs_documents WHERE name = ?').run(docId)
    return db.prepare('DELETE FROM documents WHERE id = ?').run(docId).changes > 0
  })
  return tx(id)
}

// 幂等：已存在 token 直接返回，避免静默使所有现有访客失效
// 文档不存在返回 null（路由层映射为 404）
export function generateShareToken(id: string): string | null {
  const db = getDatabase()
  const tx = db.transaction((docId: string) => {
    const row = db
      .prepare('SELECT share_token FROM documents WHERE id = ?')
      .get(docId) as { share_token: string | null } | undefined
    if (!row) return null
    if (row.share_token) return row.share_token
    const token = nanoid(20)
    db.prepare('UPDATE documents SET share_token = ? WHERE id = ?').run(token, docId)
    return token
  })
  return tx(id)
}

export function getDocumentByShareToken(token: string): DocumentMeta | null {
  const db = getDatabase()
  const row = db
    .prepare('SELECT * FROM documents WHERE share_token = ?')
    .get(token) as DbDoc | undefined
  return row ? toMeta(row, { includeShareToken: true }) : null
}
