<script setup lang="ts">
import UserPresence from '@/components/collab/UserPresence.vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

defineProps<{
  docTitle?: string
  onShare?: () => void
}>()

const route = useRoute()
const isEditorPage = computed(() => route.name === 'editor')
</script>

<template>
  <header
    class="flex h-14 items-center justify-between px-4 flex-shrink-0"
    style="
      background: var(--color-sumi-50);
      border-bottom: 1px solid var(--color-sumi-200);
    "
  >
    <!-- Logo -->
    <router-link
      to="/"
      class="flex items-center gap-2 font-semibold text-base no-underline"
      style="color: var(--color-sumi-600)"
    >
      <span class="text-xl">🌸</span>
      <span>SumiDoc</span>
    </router-link>

    <!-- 文档标题（编辑页） -->
    <div
      v-if="isEditorPage && docTitle !== undefined"
      class="flex-1 mx-4 text-center text-sm font-medium truncate"
      style="color: var(--color-petal-700)"
    >
      {{ docTitle || '无标题' }}
    </div>

    <!-- 右侧操作区 -->
    <div class="flex items-center gap-3">
      <UserPresence v-if="isEditorPage" />
      <button
        v-if="isEditorPage && onShare"
        class="flex items-center gap-1.5 rounded-2xl px-3 py-1.5 text-sm font-medium transition-colors"
        style="background: var(--color-sumi-500); color: #fff"
        @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--color-sumi-600)'"
        @mouseleave="($event.currentTarget as HTMLElement).style.background = 'var(--color-sumi-500)'"
        @click="onShare"
      >
        分享
      </button>
    </div>
  </header>
</template>
