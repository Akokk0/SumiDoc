<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'

export interface ToastItem {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

const toasts = ref<ToastItem[]>([])
const timers = new Map<string, ReturnType<typeof setTimeout>>()

function addToast(message: string, type: ToastItem['type'] = 'success') {
  const id = Math.random().toString(36).slice(2)
  toasts.value.push({ id, message, type })
  const handle = setTimeout(() => removeToast(id), 3000)
  timers.set(id, handle)
}

function removeToast(id: string) {
  const handle = timers.get(id)
  if (handle) {
    clearTimeout(handle)
    timers.delete(id)
  }
  toasts.value = toasts.value.filter((t) => t.id !== id)
}

onBeforeUnmount(() => {
  for (const handle of timers.values()) clearTimeout(handle)
  timers.clear()
})

defineExpose({ addToast })
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg text-sm font-medium"
          :style="{
            background:
              toast.type === 'error'
                ? 'var(--color-sumi-600)'
                : toast.type === 'info'
                  ? 'var(--color-yume-500)'
                  : 'var(--color-sumi-500)',
            color: '#fff',
          }"
        >
          <span>{{ toast.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
