import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { DocumentMeta } from '@sumidoc/shared'

export const useDocumentStore = defineStore('documents', () => {
  const docs = ref<DocumentMeta[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchDocs() {
    loading.value = true
    error.value = null
    try {
      const res = await fetch('/api/documents')
      const json = await res.json()
      if (json.ok) docs.value = json.data
      else error.value = json.error
    } catch {
      error.value = '网络错误，请稍后重试'
    } finally {
      loading.value = false
    }
  }

  async function createDoc(title = '无标题') {
    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })
    const json = await res.json()
    if (json.ok) {
      docs.value.unshift(json.data)
      return json.data as DocumentMeta
    }
    throw new Error(json.error)
  }

  async function renameDoc(id: string, title: string) {
    const res = await fetch(`/api/documents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })
    const json = await res.json()
    if (json.ok) {
      const doc = docs.value.find((d) => d.id === id)
      // 后端会做 trim + 200 字截断，使用归一化后的标题保证前后端一致
      if (doc) doc.title = json.data?.title ?? title
    }
  }

  async function deleteDoc(id: string) {
    const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' })
    const json = await res.json()
    if (json.ok) {
      docs.value = docs.value.filter((d) => d.id !== id)
    }
  }

  async function generateShareToken(id: string): Promise<string> {
    const res = await fetch(`/api/documents/${id}/share`, { method: 'POST' })
    const json = await res.json()
    if (json.ok) {
      const doc = docs.value.find((d) => d.id === id)
      if (doc) {
        doc.shareToken = json.data.token
        doc.hasShare = true
      }
      return json.data.token as string
    }
    throw new Error(json.error)
  }

  // 凭 share token 拉取单个文档元数据（无需 list 全部），用于 share 访客访问私有文档
  async function fetchByShareToken(token: string): Promise<DocumentMeta | null> {
    const res = await fetch(`/api/documents/by-share/${encodeURIComponent(token)}`)
    if (res.status === 404) return null
    const json = await res.json()
    if (!json.ok) return null
    const doc = json.data as DocumentMeta
    // 合并到 store，让 EditorView 能从 docs 里查到
    const idx = docs.value.findIndex((d) => d.id === doc.id)
    if (idx === -1) docs.value.push(doc)
    else docs.value[idx] = { ...docs.value[idx], ...doc }
    return doc
  }

  return {
    docs,
    loading,
    error,
    fetchDocs,
    createDoc,
    renameDoc,
    deleteDoc,
    generateShareToken,
    fetchByShareToken,
  }
})
