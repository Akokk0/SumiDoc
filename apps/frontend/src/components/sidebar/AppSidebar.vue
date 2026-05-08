<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDocumentStore } from '@/stores/documents'
import DocItem from './DocItem.vue'

const router = useRouter()
const route = useRoute()
const docStore = useDocumentStore()

const currentDocId = computed(() =>
  route.name === 'editor' ? (route.params['id'] as string) : null,
)

async function handleCreate() {
  const doc = await docStore.createDoc()
  router.push(`/doc/${doc.id}`)
}

function handleClick(id: string) {
  router.push(`/doc/${id}`)
}

async function handleDelete(id: string) {
  await docStore.deleteDoc(id)
  if (currentDocId.value === id) router.push('/')
}
</script>

<template>
  <aside
    class="flex w-60 flex-shrink-0 flex-col overflow-hidden"
    style="
      background: var(--color-sumi-100);
      border-right: 1px solid var(--color-sumi-200);
    "
  >
    <!-- 顶部搜索（占位） -->
    <div class="px-3 pt-4 pb-2">
      <div
        class="flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
        style="background: var(--color-sumi-50); border: 1px solid var(--color-sumi-200); color: var(--color-petal-400)"
      >
        🔍 搜索文档…
      </div>
    </div>

    <!-- 文档列表 -->
    <div class="flex-1 overflow-y-auto px-2 py-1">
      <p class="px-2 py-1 text-xs font-semibold" style="color: var(--color-petal-400)">
        最近文档
      </p>

      <div v-if="docStore.loading" class="px-3 py-2 text-sm" style="color: var(--color-petal-400)">
        加载中…
      </div>

      <div v-else-if="docStore.docs.length === 0" class="px-3 py-4 text-center text-sm" style="color: var(--color-petal-400)">
        还没有文档，快来创建吧 ✨
      </div>

      <DocItem
        v-for="doc in docStore.docs"
        :key="doc.id"
        :doc="doc"
        :active="doc.id === currentDocId"
        @click="handleClick"
        @rename="docStore.renameDoc"
        @delete="handleDelete"
      />
    </div>

    <!-- 新建文档按钮 -->
    <div class="p-3">
      <button
        class="w-full rounded-2xl py-2 text-sm font-semibold transition-colors"
        style="background: var(--color-sumi-500); color: #fff"
        @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--color-sumi-600)'"
        @mouseleave="($event.currentTarget as HTMLElement).style.background = 'var(--color-sumi-500)'"
        @click="handleCreate"
      >
        ✦ 新建文档
      </button>
    </div>
  </aside>
</template>
