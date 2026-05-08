<script setup lang="ts">
import { ref, nextTick } from 'vue'
import type { DocumentMeta } from '@sumidoc/shared'

const props = defineProps<{ doc: DocumentMeta; active?: boolean }>()
const emit = defineEmits<{
  rename: [id: string, title: string]
  delete: [id: string]
  click: [id: string]
}>()

const editing = ref(false)
const editTitle = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

async function startEdit() {
  editTitle.value = props.doc.title
  editing.value = true
  await nextTick()
  inputRef.value?.select()
}

function commitEdit() {
  if (editing.value && editTitle.value.trim()) {
    emit('rename', props.doc.id, editTitle.value.trim())
  }
  editing.value = false
}

function cancelEdit() {
  editing.value = false
}

function confirmDelete() {
  const title = props.doc.title || '无标题'
  if (window.confirm(`确定要删除文档「${title}」吗？此操作不可恢复。`)) {
    emit('delete', props.doc.id)
  }
}
</script>

<template>
  <div
    class="group flex items-center gap-2 rounded-xl px-3 py-2 cursor-pointer transition-all"
    :style="{
      background: active ? 'var(--color-sumi-200)' : 'transparent',
      borderLeft: active ? '2px solid var(--color-sumi-500)' : '2px solid transparent',
    }"
    @mouseenter="!active && ($event.currentTarget as HTMLElement).style.setProperty('background', 'var(--color-sumi-100)')"
    @mouseleave="!active && ($event.currentTarget as HTMLElement).style.setProperty('background', 'transparent')"
    @click="$emit('click', doc.id)"
  >
    <!-- 标题 or 编辑框 -->
    <span class="flex-1 text-sm truncate" style="color: var(--color-petal-900)" v-if="!editing">
      {{ doc.title || '无标题' }}
    </span>
    <input
      v-else
      ref="inputRef"
      v-model="editTitle"
      class="flex-1 text-sm rounded px-1 outline-none border"
      :style="{ borderColor: 'var(--color-sumi-300)', background: 'var(--color-petal-50)' }"
      @keydown.enter="commitEdit"
      @keydown.escape="cancelEdit"
      @blur="commitEdit"
      @click.stop
    />

    <!-- 操作按钮 -->
    <div
      class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
      v-if="!editing"
      @click.stop
    >
      <button
        class="rounded p-0.5 text-xs transition-colors"
        style="color: var(--color-petal-400)"
        title="重命名"
        @click="startEdit"
      >
        ✏️
      </button>
      <button
        class="rounded p-0.5 text-xs transition-colors"
        style="color: var(--color-petal-400)"
        title="删除"
        @click="confirmDelete"
      >
        🗑️
      </button>
    </div>
  </div>
</template>
