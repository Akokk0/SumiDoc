import express from 'express'
import expressWs from 'express-ws'
import cors from 'cors'
import { hocuspocus } from './hocuspocus.js'
import documentRoutes from './routes/documents.js'

const { app } = expressWs(express())

app.use(cors({ origin: ['http://localhost:5173'], credentials: true }))
app.use(express.json({ limit: '64kb' }))

// REST API
app.use('/api/documents', documentRoutes)

// WebSocket 协作端点：express-ws 的 ws 实例与 Hocuspocus 期望的 WebSocket 类型并不相同，
// 但运行时接口完全兼容（都基于 ws 库），这里用一次类型断言桥接
app.ws('/collaboration', (ws, req) => {
  hocuspocus.handleConnection(ws as unknown as Parameters<typeof hocuspocus.handleConnection>[0], req)
})

// 健康检查
app.get('/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() })
})

const PORT = Number(process.env['PORT'] ?? 3000)
app.listen(PORT, () => {
  console.log(`🌸 SumiDoc backend running on http://localhost:${PORT}`)
})
