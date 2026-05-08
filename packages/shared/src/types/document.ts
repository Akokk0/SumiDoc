export interface DocumentMeta {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  /** 该文档是否已开启分享 */
  hasShare?: boolean
  /** 分享 token —— 仅持有合法 token 的请求会拿到，列表接口不返回 */
  shareToken?: string | null
}

export interface CreateDocInput {
  title?: string
}

export interface UpdateDocInput {
  title: string
}
