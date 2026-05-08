// 注：foreign_keys pragma 已在 db.ts 启用，FK 约束才生效
export const CREATE_TABLES = `
  CREATE TABLE IF NOT EXISTS documents (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL DEFAULT '无标题',
    created_at  INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL,
    share_token TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS yjs_documents (
    name  TEXT PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,
    data  BLOB NOT NULL
  );
`
