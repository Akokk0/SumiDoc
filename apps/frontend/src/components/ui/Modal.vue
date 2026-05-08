<script setup lang="ts">
defineProps<{ title?: string }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      style="background: rgba(45, 31, 39, 0.35); backdrop-filter: blur(6px)"
    >
      <div
        class="w-full max-w-md rounded-3xl shadow-xl"
        style="background: var(--color-petal-50); border: 1px solid var(--color-sumi-200)"
      >
        <div class="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 class="text-lg font-semibold" style="color: var(--color-petal-900)">
            {{ title }}
          </h2>
          <button
            class="flex h-8 w-8 items-center justify-center rounded-full transition-colors"
            style="color: var(--color-petal-400)"
            @mouseenter="($event.currentTarget as HTMLElement).style.background = 'var(--color-sumi-100)'"
            @mouseleave="($event.currentTarget as HTMLElement).style.background = 'transparent'"
            @click="$emit('close')"
          >
            ✕
          </button>
        </div>
        <div class="px-6 pb-6">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
