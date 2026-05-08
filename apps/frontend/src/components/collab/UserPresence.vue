<script setup lang="ts">
import { useCollabStore } from '@/stores/collab'
import UserAvatar from './UserAvatar.vue'

const collabStore = useCollabStore()
</script>

<template>
  <div class="flex items-center gap-1">
    <TransitionGroup name="avatar">
      <UserAvatar
        v-for="user in collabStore.onlineUsers"
        :key="user.id"
        :user="user"
        size="sm"
        class="-ml-1 first:ml-0 ring-2 ring-white"
      />
    </TransitionGroup>
    <!-- 连接状态指示点 -->
    <span
      class="ml-2 h-2 w-2 rounded-full flex-shrink-0"
      :class="{
        'bg-green-400': collabStore.status === 'synced' || collabStore.status === 'connected',
        'bg-amber-400 animate-pulse': collabStore.status === 'connecting',
        'bg-red-400': collabStore.status === 'disconnected',
      }"
      :title="
        collabStore.status === 'synced'
          ? '已同步'
          : collabStore.status === 'connected'
            ? '已连接'
            : collabStore.status === 'connecting'
              ? '连接中…'
              : '已断开'
      "
    />
  </div>
</template>

<style scoped>
.avatar-enter-active,
.avatar-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.avatar-enter-from,
.avatar-leave-to {
  opacity: 0;
  transform: scale(0.7);
}
</style>
