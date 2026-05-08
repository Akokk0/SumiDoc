<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import AppLayout from '@/components/layout/AppLayout.vue'
import AppSidebar from '@/components/sidebar/AppSidebar.vue'
import TiptapEditor from '@/components/editor/TiptapEditor.vue'
import Modal from '@/components/ui/Modal.vue'
import Toast from '@/components/ui/Toast.vue'
import { useDocumentStore } from '@/stores/documents'
import { useUserStore } from '@/stores/user'
import { useCollabStore } from '@/stores/collab'
import { useCollaboration } from '@/composables/useCollaboration'
import { USER_COLORS } from '@/utils/colors'

const props = defineProps<{ id: string }>()

const router = useRouter()
const route = useRoute()
const docStore = useDocumentStore()
const userStore = useUserStore()
const collabStore = useCollabStore()
const toast = ref<InstanceType<typeof Toast> | null>(null)

// 用户身份弹窗
const showProfileModal = ref(!userStore.hasProfile)
const profileName = ref(userStore.profile.name)
const profileColor = ref(userStore.profile.color)

function saveProfile() {
  if (!profileName.value.trim()) return
  userStore.setProfile(profileName.value.trim(), profileColor.value)
  showProfileModal.value = false
}

// 当前文档
const doc = computed(() => docStore.docs.find((d) => d.id === props.id) ?? null)
const docTitle = computed(() => doc.value?.title ?? '加载中…')

// 从 URL 提取分享 token（仅取首个值）
const shareToken = computed(() => {
  const raw = route.query['share']
  return typeof raw === 'string' ? raw : undefined
})

// 初始化协作
const { ydoc, provider, localReady, updateShareToken } = useCollaboration(props.id, {
  shareToken: shareToken.value,
})

onMounted(async () => {
  // share 访客优先走 by-share 接口，避免依赖（且未来可能不返回该文档的）公开 list
  if (shareToken.value) {
    const fetched = await docStore.fetchByShareToken(shareToken.value)
    if (!fetched || fetched.id !== props.id) {
      router.replace('/')
    }
    return
  }
  if (docStore.docs.length === 0) await docStore.fetchDocs()
  if (!docStore.docs.find((d) => d.id === props.id)) {
    router.replace('/')
  }
})

// 标题内联编辑
const editingTitle = ref(false)
const titleInput = ref('')

function startEditTitle() {
  titleInput.value = doc.value?.title ?? ''
  editingTitle.value = true
}

async function commitTitle() {
  if (editingTitle.value && titleInput.value.trim()) {
    await docStore.renameDoc(props.id, titleInput.value.trim())
  }
  editingTitle.value = false
}

// 分享
async function handleShare() {
  try {
    const token = await docStore.generateShareToken(props.id)
    // 把 token 写入当前 URL（刷新仍可用）并立刻让 provider 用新 token 重连，
    // 避免后续断线重连时鉴权失败
    await router.replace({ query: { ...route.query, share: token } })
    updateShareToken(token)
    const url = `${window.location.origin}/doc/${props.id}?share=${encodeURIComponent(token)}`
    await navigator.clipboard.writeText(url)
    toast.value?.addToast('分享链接已复制 ✨', 'success')
  } catch {
    toast.value?.addToast('复制失败，请手动复制', 'error')
  }
}

// 连接状态文案
const statusText = computed(() => {
  switch (collabStore.status) {
    case 'synced': return '已同步'
    case 'connected': return '已连接'
    case 'connecting': return '连接中…'
    case 'disconnected': return '已断开'
  }
})

const isDisconnected = computed(() => collabStore.status === 'disconnected')
</script>

<template>
  <AppLayout :doc-title="docTitle" :on-share="handleShare">
    <AppSidebar />

    <main class="flex flex-1 flex-col overflow-hidden" style="background: var(--color-petal-50)">
      <!-- 鉴权失败 banner -->
      <Transition name="banner">
        <div
          v-if="collabStore.authError"
          class="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white"
          style="background: var(--color-sumi-600)"
        >
          <span class="h-2 w-2 rounded-full bg-white/60" />
          {{ collabStore.authError }}
        </div>
      </Transition>

      <!-- 断开连接提示 banner -->
      <Transition name="banner">
        <div
          v-if="isDisconnected && !collabStore.authError"
          class="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white"
          style="background: var(--color-sumi-600)"
        >
          <span class="h-2 w-2 rounded-full bg-white/60" />
          连接已断开，正在重连…内容已自动保存到本地
        </div>
      </Transition>

      <!-- 标题 -->
      <div class="mx-auto w-full max-w-3xl px-8 pt-12 pb-4">
        <h1
          v-if="!editingTitle"
          class="cursor-text text-4xl font-bold leading-tight select-text"
          style="font-family: var(--font-serif); color: var(--color-petal-900); caret-color: var(--color-sumi-500)"
          @click="startEditTitle"
        >
          {{ doc?.title || '无标题' }}
        </h1>
        <input
          v-else
          v-model="titleInput"
          class="w-full border-0 bg-transparent text-4xl font-bold leading-tight outline-none"
          style="font-family: var(--font-serif); color: var(--color-petal-900); caret-color: var(--color-sumi-500)"
          autofocus
          @keydown.enter="commitTitle"
          @keydown.escape="editingTitle = false"
          @blur="commitTitle"
        />
        <p class="mt-2 text-sm" style="color: var(--color-petal-300)">
          点击标题修改 · 点击正文开始写作
        </p>
      </div>

      <!-- 编辑器正文 -->
      <div class="flex-1 overflow-y-auto">
        <div class="mx-auto w-full max-w-3xl px-8 pb-24">
          <div class="prose prose-lg max-w-none sumi-prose">
            <div v-if="!localReady" class="flex flex-col gap-3 py-4" aria-label="正在加载文档…">
              <div class="h-4 w-2/3 animate-pulse rounded-full" style="background: var(--color-sumi-100)" />
              <div class="h-4 w-1/2 animate-pulse rounded-full" style="background: var(--color-sumi-100)" />
              <div class="h-4 w-3/4 animate-pulse rounded-full" style="background: var(--color-sumi-100)" />
            </div>
            <TiptapEditor v-else :ydoc="ydoc" :provider="provider" />
          </div>
        </div>
      </div>

      <!-- 底栏：连接状态 + 提示 -->
      <div
        class="flex items-center justify-between px-8 py-2 text-xs"
        style="color: var(--color-petal-400); border-top: 1px solid var(--color-sumi-200)"
      >
        <span>{{ collabStore.onlineUsers.length > 0 ? `${collabStore.onlineUsers.length + 1} 人在线` : '仅你一人' }}</span>
        <div class="flex items-center gap-1.5">
          <span
            class="h-1.5 w-1.5 rounded-full"
            :class="{
              'bg-green-400': collabStore.status === 'synced' || collabStore.status === 'connected',
              'bg-amber-400': collabStore.status === 'connecting',
              'bg-red-400': collabStore.status === 'disconnected',
            }"
          />
          <span>{{ statusText }}</span>
        </div>
      </div>
    </main>
  </AppLayout>

  <!-- 首次设置昵称弹窗 -->
  <Modal v-if="showProfileModal" title="你好，欢迎来到 SumiDoc 🌸" @close="showProfileModal = false">
    <div class="flex flex-col gap-4">
      <div>
        <label class="mb-1 block text-sm font-medium" style="color: var(--color-petal-700)">
          昵称
        </label>
        <input
          v-model="profileName"
          type="text"
          placeholder="输入你的昵称…"
          maxlength="20"
          autofocus
          class="w-full rounded-2xl border px-4 py-2.5 text-sm outline-none transition-colors"
          :style="{
            borderColor: 'var(--color-sumi-200)',
            background: 'var(--color-sumi-50)',
            color: 'var(--color-petal-900)',
          }"
          @keydown.enter="saveProfile"
        />
      </div>
      <div>
        <label class="mb-2 block text-sm font-medium" style="color: var(--color-petal-700)">
          选择颜色
        </label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="color in USER_COLORS"
            :key="color"
            class="h-7 w-7 rounded-full transition-all"
            :style="{
              background: color,
              outline: profileColor === color ? `3px solid ${color}` : 'none',
              outlineOffset: '2px',
              transform: profileColor === color ? 'scale(1.25)' : 'scale(1)',
            }"
            @click="profileColor = color"
          />
        </div>
      </div>
      <button
        class="w-full rounded-2xl py-2.5 text-sm font-semibold transition-all"
        :style="{
          background: profileName.trim() ? 'var(--color-sumi-500)' : 'var(--color-petal-300)',
          color: '#fff',
          cursor: profileName.trim() ? 'pointer' : 'not-allowed',
          boxShadow: profileName.trim() ? '0 4px 16px rgba(232,85,138,0.3)' : 'none',
        }"
        @click="saveProfile"
      >
        开始写作 ✨
      </button>
    </div>
  </Modal>

  <Toast ref="toast" />
</template>

<style scoped>
.banner-enter-active,
.banner-leave-active {
  transition: all 0.25s ease;
}
.banner-enter-from,
.banner-leave-to {
  opacity: 0;
  transform: translateY(-100%);
}

/* Tiptap prose 样式覆盖 */
:deep(.sumi-prose .tiptap) {
  font-family: var(--font-serif);
  color: var(--color-petal-900);
  line-height: 1.8;
}
:deep(.sumi-prose .tiptap h1),
:deep(.sumi-prose .tiptap h2),
:deep(.sumi-prose .tiptap h3) {
  font-family: var(--font-serif);
  font-weight: 700;
  color: var(--color-petal-900);
  margin-top: 1.5em;
  margin-bottom: 0.5em;
}
:deep(.sumi-prose .tiptap h1) { font-size: 1.875rem; }
:deep(.sumi-prose .tiptap h2) { font-size: 1.5rem; }
:deep(.sumi-prose .tiptap h3) { font-size: 1.25rem; }
:deep(.sumi-prose .tiptap blockquote) {
  border-left: 3px solid var(--color-sumi-400);
  padding-left: 1rem;
  color: var(--color-petal-500);
  font-style: italic;
  margin: 1rem 0;
}
:deep(.sumi-prose .tiptap code) {
  font-family: var(--font-mono);
  font-size: 0.875em;
  background: var(--color-sumi-100);
  color: var(--color-sumi-700);
  padding: 0.1em 0.35em;
  border-radius: 4px;
}
:deep(.sumi-prose .tiptap pre) {
  background: var(--color-petal-900);
  color: var(--color-petal-100);
  border-radius: 12px;
  padding: 1rem 1.25rem;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 0.875rem;
}
:deep(.sumi-prose .tiptap pre code) {
  background: transparent;
  color: inherit;
  padding: 0;
}
:deep(.sumi-prose .tiptap a) {
  color: var(--color-sumi-500);
  text-decoration: underline;
  text-decoration-color: var(--color-sumi-300);
}
:deep(.sumi-prose .tiptap hr) {
  border-color: var(--color-sumi-200);
  margin: 2rem 0;
}
</style>
