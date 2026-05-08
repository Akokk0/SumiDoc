import { Router } from 'express'
import {
  listDocuments,
  createDocument,
  renameDocument,
  deleteDocument,
  generateShareToken,
  getDocumentByShareToken,
} from '../services/documentService.js'

const router = Router()

router.get('/', (_req, res) => {
  const docs = listDocuments()
  res.json({ ok: true, data: docs })
})

router.post('/', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  if ('title' in body && typeof body['title'] !== 'string') {
    res.status(400).json({ ok: false, error: 'title 必须为字符串' })
    return
  }
  const doc = createDocument(body['title'])
  res.status(201).json({ ok: true, data: doc })
})

router.get('/by-share/:token', (req, res) => {
  const { token } = req.params
  const doc = getDocumentByShareToken(token)
  if (!doc) {
    res.status(404).json({ ok: false, error: '分享链接无效或已失效' })
    return
  }
  res.json({ ok: true, data: doc })
})

router.patch('/:id', (req, res) => {
  const { id } = req.params
  const body = (req.body ?? {}) as Record<string, unknown>
  if (typeof body['title'] !== 'string' || !body['title'].trim()) {
    res.status(400).json({ ok: false, error: '标题必须为非空字符串' })
    return
  }
  const normalized = renameDocument(id, body['title'])
  if (!normalized) {
    res.status(404).json({ ok: false, error: '文档不存在' })
    return
  }
  res.json({ ok: true, data: { title: normalized } })
})

router.delete('/:id', (req, res) => {
  const { id } = req.params
  const ok = deleteDocument(id)
  if (!ok) {
    res.status(404).json({ ok: false, error: '文档不存在' })
    return
  }
  res.json({ ok: true })
})

router.post('/:id/share', (req, res) => {
  const { id } = req.params
  const token = generateShareToken(id)
  if (!token) {
    res.status(404).json({ ok: false, error: '文档不存在' })
    return
  }
  res.json({ ok: true, data: { token } })
})

export default router
