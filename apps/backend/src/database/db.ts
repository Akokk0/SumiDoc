import Database from 'better-sqlite3'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CREATE_TABLES } from './schema.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DB_PATH = join(__dirname, '../../data/sumidoc.db')

let db: Database.Database | null = null

// 早期版本的 yjs_documents 没有 FK 约束。启动时检测并就地迁移到带 ON DELETE CASCADE
// 的新表结构，避免父文档删除后留下孤儿
function migrateYjsDocumentsFk(database: Database.Database) {
  const tableExists = database
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='yjs_documents'")
    .get() as { name: string } | undefined
  if (!tableExists) return

  const fkList = database
    .prepare("SELECT * FROM pragma_foreign_key_list('yjs_documents')")
    .all() as Array<{ table: string }>
  if (fkList.some((fk) => fk.table === 'documents')) return

  // 迁移期间关闭 FK 校验，并清理孤儿数据避免 INSERT 失败
  database.pragma('foreign_keys = OFF')
  try {
    database.exec(`
      BEGIN;
      DELETE FROM yjs_documents WHERE name NOT IN (SELECT id FROM documents);
      CREATE TABLE yjs_documents_new (
        name TEXT PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,
        data BLOB NOT NULL
      );
      INSERT INTO yjs_documents_new (name, data) SELECT name, data FROM yjs_documents;
      DROP TABLE yjs_documents;
      ALTER TABLE yjs_documents_new RENAME TO yjs_documents;
      COMMIT;
    `)
  } finally {
    database.pragma('foreign_keys = ON')
  }
}

export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.exec(CREATE_TABLES)
    migrateYjsDocumentsFk(db)
    db.pragma('foreign_keys = ON')
  }
  return db
}
