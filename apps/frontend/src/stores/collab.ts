import { ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import type { AwarenessUser } from '@sumidoc/shared'
import type { HocuspocusProvider } from '@hocuspocus/provider'

export type CollabStatus = 'connecting' | 'connected' | 'synced' | 'disconnected'

export const useCollabStore = defineStore('collab', () => {
  const onlineUsers = ref<AwarenessUser[]>([])
  const status = ref<CollabStatus>('connecting')
  const authError = ref<string | null>(null)
  const provider = shallowRef<HocuspocusProvider | null>(null)

  function setOnlineUsers(users: AwarenessUser[]) {
    onlineUsers.value = users
  }

  function setStatus(s: CollabStatus) {
    status.value = s
  }

  function setAuthError(message: string | null) {
    authError.value = message
  }

  function setProvider(p: HocuspocusProvider) {
    provider.value = p
  }

  function reset() {
    onlineUsers.value = []
    status.value = 'connecting'
    authError.value = null
    provider.value = null
  }

  return {
    onlineUsers,
    status,
    authError,
    provider,
    setOnlineUsers,
    setStatus,
    setAuthError,
    setProvider,
    reset,
  }
})
