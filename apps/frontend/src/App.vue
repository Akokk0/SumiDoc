<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <!-- 用 doc id 做 key：切换不同文档时强制重建 EditorView，
       否则 useCollaboration 闭包里的 ydoc / provider 仍绑定旧文档；
       同一文档内 query 变化（如 ?share=xxx）不重建，避免丢失编辑器状态 -->
  <RouterView :key="(route.params.id as string | undefined) ?? route.path" />
</template>
