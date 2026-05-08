<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDocumentStore } from '@/stores/documents'
import AppLayout from '@/components/layout/AppLayout.vue'
import AppSidebar from '@/components/sidebar/AppSidebar.vue'
import { formatRelativeTime } from '@/utils/date'

const router = useRouter()
const docStore = useDocumentStore()
const creating = ref(false)

onMounted(() => docStore.fetchDocs())

async function createAndNavigate() {
  if (creating.value) return
  creating.value = true
  try {
    const doc = await docStore.createDoc()
    router.push(`/doc/${doc.id}`)
  } finally {
    creating.value = false
  }
}
</script>

<template>
  <AppLayout>
    <AppSidebar />

    <main class="flex flex-1 flex-col items-center justify-center overflow-y-auto p-8" style="background: var(--color-petal-50)">
      <div class="w-full max-w-2xl">

        <!-- 欢迎区 -->
        <div class="mb-10 text-center">
          <div
            class="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-3xl text-4xl shadow-lg"
            style="background: linear-gradient(135deg, var(--color-sumi-100), var(--color-yume-100)); box-shadow: 0 8px 24px rgba(232,85,138,0.15)"
          >
            🌸
          </div>
          <h1 class="mb-2 text-3xl font-bold" style="color: var(--color-petal-900); font-family: var(--font-serif)">
            欢迎使用 SumiDoc
          </h1>
          <p class="text-base" style="color: var(--color-petal-400)">
            轻量协作文档，多人实时编辑
          </p>
        </div>

        <!-- 新建按钮 -->
        <div class="mb-12 text-center">
          <button
            class="rounded-3xl px-10 py-3.5 text-base font-semibold transition-all disabled:opacity-60"
            style="
              background: var(--color-sumi-500);
              color: #fff;
              box-shadow: 0 4px 24px rgba(232,85,138,0.3);
            "
            :disabled="creating"
            @mouseenter="($event.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'"
            @mouseleave="($event.currentTarget as HTMLElement).style.transform = 'translateY(0)'"
            @click="createAndNavigate"
          >
            {{ creating ? '创建中…' : '✦ 新建文档' }}
          </button>
        </div>

        <!-- 最近文档 -->
        <template v-if="docStore.docs.length > 0">
          <h2 class="mb-3 text-xs font-semibold uppercase tracking-widest" style="color: var(--color-petal-400)">
            最近文档
          </h2>
          <div class="flex flex-col gap-2">
            <router-link
              v-for="doc in docStore.docs.slice(0, 10)"
              :key="doc.id"
              :to="`/doc/${doc.id}`"
              class="group flex items-center justify-between rounded-2xl px-5 py-3.5 no-underline transition-all"
              style="background: white; border: 1px solid var(--color-sumi-200)"
              @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--color-sumi-50)'"
              @mouseleave="($event.currentTarget as HTMLElement).style.background = 'white'"
            >
              <div class="flex items-center gap-3">
                <span class="text-lg">📄</span>
                <span class="font-medium" style="color: var(--color-petal-900)">
                  {{ doc.title || '无标题' }}
                </span>
              </div>
              <span class="text-xs" style="color: var(--color-petal-400)">
                {{ formatRelativeTime(doc.updatedAt) }}
              </span>
            </router-link>
          </div>
        </template>

        <!-- 空状态 -->
        <template v-else-if="!docStore.loading">
          <div class="rounded-3xl px-8 py-10 text-center" style="background: white; border: 1px dashed var(--color-sumi-300)">
            <div class="mb-3 text-3xl">✨</div>
            <p class="text-sm" style="color: var(--color-petal-400)">
              还没有文档，点击上方按钮创建第一篇吧
            </p>
          </div>
        </template>

      </div>
    </main>
  </AppLayout>
</template>
