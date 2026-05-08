import { onUnmounted, ref } from 'vue'
import * as Y from 'yjs'
import { IndexeddbPersistence } from 'y-indexeddb'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { useUserStore } from '@/stores/user'
import { useCollabStore } from '@/stores/collab'
import type { AwarenessUser } from '@sumidoc/shared'

export interface CollaborationOptions {
  shareToken?: string
}

export function useCollaboration(documentId: string, options: CollaborationOptions = {}) {
  const userStore = useUserStore()
  const collabStore = useCollabStore()

  const ydoc = new Y.Doc()

  // 编辑器就绪条件：必须先等 IndexedDB 加载完，再满足以下任一：
  //   (a) 本地已有缓存内容；
  //   (b) Hocuspocus 已 synced（远端内容到达）；
  //   (c) 800ms 兜底超时（离线 / 后端宕机时不阻塞编辑）
  // 通过 localLoaded gate 避免 onSynced 比 whenSynced 更早触发的竞态
  const localReady = ref(false)
  const indexeddbProvider = new IndexeddbPersistence(`sumidoc-${documentId}`, ydoc)

  let localLoaded = false
  let serverSynced = false
  let fallbackFired = false
  let serverSyncedTimeout: ReturnType<typeof setTimeout> | null = null

  function maybeReady() {
    if (localReady.value) return
    if (!localLoaded) return
    const hasLocalContent = ydoc.getXmlFragment('default').length > 0
    if (hasLocalContent || serverSynced || fallbackFired) {
      if (serverSyncedTimeout) {
        clearTimeout(serverSyncedTimeout)
        serverSyncedTimeout = null
      }
      localReady.value = true
    }
  }

  indexeddbProvider.whenSynced.then(() => {
    localLoaded = true
    if (ydoc.getXmlFragment('default').length === 0 && !serverSynced) {
      serverSyncedTimeout = setTimeout(() => {
        fallbackFired = true
        maybeReady()
      }, 800)
    }
    maybeReady()
  })

  const wsUrl = (import.meta.env['VITE_WS_URL'] as string | undefined) ?? ''

  // currentShareToken 是动态的：handleShare 生成新 token 后会更新，
  // token 工厂函数让每次重连都读最新值，避免旧 token 闭包导致鉴权失败
  let currentShareToken: string | undefined = options.shareToken
  function buildToken(): string {
    return JSON.stringify({
      userId: userStore.profile.id,
      shareToken: currentShareToken,
    })
  }

  const provider = new HocuspocusProvider({
    url: `${wsUrl}/collaboration`,
    name: documentId,
    document: ydoc,
    token: buildToken,
    onConnect() {
      collabStore.setStatus('connected')
    },
    onDisconnect() {
      collabStore.setStatus('disconnected')
    },
    onSynced() {
      collabStore.setStatus('synced')
      serverSynced = true
      maybeReady()
    },
    onAuthenticationFailed({ reason }) {
      collabStore.setStatus('disconnected')
      collabStore.setAuthError(reason || '无权访问该文档')
    },
    onAwarenessUpdate({ states }) {
      const users: AwarenessUser[] = []
      for (const state of states) {
        const s = state as { clientId?: number; user?: AwarenessUser }
        if (s.clientId !== ydoc.clientID && s.user) {
          users.push({ ...s.user, clientId: s.clientId })
        }
      }
      collabStore.setOnlineUsers(users)
    },
  })

  provider.setAwarenessField('user', {
    id: userStore.profile.id,
    name: userStore.profile.name,
    color: userStore.profile.color,
  })

  collabStore.setProvider(provider)

  // handleShare 后只更新内存中的 token：
  //   - 当前 WebSocket 在 share_token 生成前就已通过鉴权，session 仍然有效，无需重连
  //   - buildToken 是函数形式，未来任何重连（页面刷新、网络抖动）都会读到最新值
  // 主动 disconnect()+connect() 会让 banner 闪现"已断开"，给用户错觉以为分享操作弄断了连接
  function updateShareToken(token: string) {
    currentShareToken = token
    collabStore.setAuthError(null)
  }

  onUnmounted(() => {
    if (serverSyncedTimeout) clearTimeout(serverSyncedTimeout)
    provider.destroy()
    indexeddbProvider.destroy()
    ydoc.destroy()
    collabStore.reset()
  })

  return { ydoc, provider, indexeddbProvider, localReady, updateShareToken }
}
