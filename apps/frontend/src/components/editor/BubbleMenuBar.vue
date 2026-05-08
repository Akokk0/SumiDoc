<script setup lang="ts">
import { BubbleMenu } from '@tiptap/vue-3'
import type { Editor } from '@tiptap/vue-3'
import { sanitizeUrl } from '@/utils/url'

const props = defineProps<{ editor: Editor }>()

function handleLink() {
  const current = props.editor.getAttributes('link').href as string | undefined
  const input = window.prompt('链接地址：', current ?? '')
  if (input === null) return
  if (input.trim() === '') {
    props.editor.chain().focus().extendMarkRange('link').unsetLink().run()
    return
  }
  const safe = sanitizeUrl(input)
  if (!safe) {
    window.alert('链接地址无效，仅支持 http / https / mailto / tel')
    return
  }
  props.editor.chain().focus().extendMarkRange('link').setLink({ href: safe }).run()
}
</script>

<template>
  <BubbleMenu
    :editor="editor"
    :tippy-options="{ duration: 100, placement: 'top' }"
    class="bubble-menu"
  >
    <div
      class="flex items-center gap-0.5 rounded-2xl px-2 py-1.5 shadow-lg"
      style="
        background: var(--color-petal-900);
        border: 1px solid rgba(255,255,255,0.1);
      "
    >
      <!-- Bold -->
      <button
        class="bubble-btn"
        :class="{ 'is-active': editor.isActive('bold') }"
        title="加粗 (⌘B)"
        @click="editor.chain().focus().toggleBold().run()"
      >
        <strong>B</strong>
      </button>

      <!-- Italic -->
      <button
        class="bubble-btn"
        :class="{ 'is-active': editor.isActive('italic') }"
        title="斜体 (⌘I)"
        @click="editor.chain().focus().toggleItalic().run()"
      >
        <em>I</em>
      </button>

      <!-- Strike -->
      <button
        class="bubble-btn"
        :class="{ 'is-active': editor.isActive('strike') }"
        title="删除线"
        @click="editor.chain().focus().toggleStrike().run()"
      >
        <s>S</s>
      </button>

      <!-- Code inline -->
      <button
        class="bubble-btn"
        :class="{ 'is-active': editor.isActive('code') }"
        title="行内代码"
        @click="editor.chain().focus().toggleCode().run()"
      >
        <code class="text-xs">`c`</code>
      </button>

      <div class="mx-1 h-4 w-px" style="background: rgba(255,255,255,0.2)" />

      <!-- H1 -->
      <button
        class="bubble-btn text-xs font-bold"
        :class="{ 'is-active': editor.isActive('heading', { level: 1 }) }"
        title="标题 1"
        @click="editor.chain().focus().toggleHeading({ level: 1 }).run()"
      >H1</button>

      <!-- H2 -->
      <button
        class="bubble-btn text-xs font-bold"
        :class="{ 'is-active': editor.isActive('heading', { level: 2 }) }"
        title="标题 2"
        @click="editor.chain().focus().toggleHeading({ level: 2 }).run()"
      >H2</button>

      <div class="mx-1 h-4 w-px" style="background: rgba(255,255,255,0.2)" />

      <!-- Link -->
      <button
        class="bubble-btn text-xs"
        :class="{ 'is-active': editor.isActive('link') }"
        title="插入链接"
        @click="handleLink"
      >🔗</button>
    </div>
  </BubbleMenu>
</template>

<style scoped>
.bubble-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 4px;
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.75);
  font-size: 13px;
  transition: background 0.15s, color 0.15s;
  cursor: pointer;
}
.bubble-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}
.bubble-btn.is-active {
  background: var(--color-sumi-500);
  color: #fff;
}
</style>
