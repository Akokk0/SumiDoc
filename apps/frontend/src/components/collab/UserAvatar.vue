<script setup lang="ts">
import { computed, ref } from 'vue'
import type { AwarenessUser } from '@sumidoc/shared'
import { safeColor } from '@/utils/colors'

const props = defineProps<{ user: AwarenessUser; size?: 'sm' | 'md' }>()

// 远端 awareness 来源不可信，颜色必须经过严格 hex 校验
const displayColor = computed(() => safeColor(props.user.color))
const displayName = computed(() => (props.user.name || '匿名').slice(0, 24))

// 气泡通过 Teleport 渲染到 body，避开 AppLayout / header 的 overflow-hidden 裁切
const anchor = ref<HTMLElement | null>(null)
const hovered = ref(false)
const tipLeft = ref(0)
const tipTop = ref(0)

function showTip() {
  if (!anchor.value) return
  const r = anchor.value.getBoundingClientRect()
  tipLeft.value = r.left + r.width / 2
  tipTop.value = r.bottom + 6
  hovered.value = true
}
function hideTip() {
  hovered.value = false
}
</script>

<template>
  <div
    ref="anchor"
    class="relative flex-shrink-0"
    @mouseenter="showTip"
    @mouseleave="hideTip"
  >
    <div
      class="flex items-center justify-center rounded-full font-semibold text-white select-none"
      :class="size === 'sm' ? 'w-7 h-7 text-xs' : 'w-8 h-8 text-sm'"
      :style="{ background: displayColor }"
    >
      {{ displayName.charAt(0).toUpperCase() || '?' }}
    </div>
    <Teleport to="body">
      <div
        v-if="hovered"
        class="fixed -translate-x-1/2 whitespace-nowrap rounded-xl px-2 py-1 text-xs font-medium text-white pointer-events-none shadow-lg z-[9999]"
        :style="{
          left: tipLeft + 'px',
          top: tipTop + 'px',
          background: displayColor,
        }"
      >
        {{ displayName }}
      </div>
    </Teleport>
  </div>
</template>
