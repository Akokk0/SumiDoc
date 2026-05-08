<script setup lang="ts">
import AppHeader from './AppHeader.vue'

defineProps<{
  docTitle?: string
  onShare?: () => void
}>()
</script>

<template>
  <div class="flex h-full flex-col overflow-hidden">
    <AppHeader :doc-title="docTitle" :on-share="onShare" />
    <div class="flex flex-1 overflow-hidden">
      <slot />
    </div>
  </div>
</template>
