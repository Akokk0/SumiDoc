<script setup lang="ts">
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center gap-4">
    <div class="text-6xl">🌸</div>
    <h1 class="text-2xl font-bold" style="color: var(--color-petal-900)">页面不存在</h1>
    <p style="color: var(--color-petal-400)">这里什么都没有…</p>
    <router-link
      to="/"
      class="rounded-2xl px-6 py-2 text-sm font-semibold no-underline transition-colors"
      style="background: var(--color-sumi-500); color: #fff"
    >
      回到首页
    </router-link>
  </div>
</template>
