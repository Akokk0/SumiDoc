import { Hocuspocus } from '@hocuspocus/server'
import { Database } from '@hocuspocus/extension-database'
import { Logger } from '@hocuspocus/extension-logger'
import { getDatabase } from './database/db.js'

interface YjsRow {
  data: Buffer
}

interface DocAuthRow {
  id: string
  share_token: string | null
}

interface ConnectionToken {
  userId?: string
  shareToken?: string
}

function parseToken(raw: string): ConnectionToken {
  try {
    const parsed = JSON.parse(raw) as ConnectionToken
    if (parsed && typeof parsed === 'object') return parsed
  } catch {
    // 兼容旧版直接传 userId 字符串
  }
  return { userId: raw }
}

export const hocuspocus = new Hocuspocus()

hocuspocus.configure({
  extensions: [
    new Logger(),
    new Database({
      fetch: async ({ documentName }: { documentName: string }) => {
        const db = getDatabase()
        const row = db
          .prepare('SELECT data FROM yjs_documents WHERE name = ?')
          .get(documentName) as YjsRow | undefined
        return row?.data ?? null
      },
      store: async ({ documentName, state }: { documentName: string; state: Buffer }) => {
        const db = getDatabase()
        const tx = db.transaction((name: string, data: Buffer) => {
          // 父文档已被删除时跳过写入，避免连接残存导致重建孤儿 yjs_documents
          const exists = db
            .prepare('SELECT 1 FROM documents WHERE id = ?')
            .get(name) as { 1: number } | undefined
          if (!exists) return
          db.prepare(
            `INSERT INTO yjs_documents (name, data) VALUES (?, ?)
             ON CONFLICT(name) DO UPDATE SET data = excluded.data`,
          ).run(name, data)
          db.prepare('UPDATE documents SET updated_at = ? WHERE id = ?').run(Date.now(), name)
        })
        tx(documentName, state)
      },
    }),
  ],
  debounce: 2000,
  maxDebounce: 10000,
  async onAuthenticate(data: { documentName: string; token: string }) {
    const { documentName, token } = data
    const db = getDatabase()
    const doc = db
      .prepare('SELECT id, share_token FROM documents WHERE id = ?')
      .get(documentName) as DocAuthRow | undefined

    if (!doc) {
      throw new Error('Document not found')
    }

    const parsed = parseToken(token ?? '')

    // 文档若已开启分享，则必须持有匹配 share token 才能连接（包括创建者本人 —
    // 前端会在生成 token 时同步把 ?share=xxx 写进当前 URL，刷新仍可用）
    if (doc.share_token) {
      if (!parsed.shareToken || parsed.shareToken !== doc.share_token) {
        throw new Error('Invalid share token')
      }
    }

    return { userId: parsed.userId ?? 'anonymous' }
  },
})
