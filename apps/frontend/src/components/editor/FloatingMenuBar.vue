<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { FloatingMenu } from '@tiptap/vue-3'
import type { Editor } from '@tiptap/vue-3'
import type { EditorState } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

const props = defineProps<{ editor: Editor }>()

const COMMANDS = [
  { label: '标题 1', icon: 'H1', desc: '大标题', action: (e: Editor) => e.chain().focus().toggleHeading({ level: 1 }).run() },
  { label: '标题 2', icon: 'H2', desc: '中标题', action: (e: Editor) => e.chain().focus().toggleHeading({ level: 2 }).run() },
  { label: '标题 3', icon: 'H3', desc: '小标题', action: (e: Editor) => e.chain().focus().toggleHeading({ level: 3 }).run() },
  { label: '无序列表', icon: '•', desc: '项目符号列表', action: (e: Editor) => e.chain().focus().toggleBulletList().run() },
  { label: '有序列表', icon: '1.', desc: '数字编号列表', action: (e: Editor) => e.chain().focus().toggleOrderedList().run() },
  { label: '待办事项', icon: '☑', desc: '可勾选的任务', action: (e: Editor) => e.chain().focus().toggleTaskList().run() },
  { label: '引用块', icon: '❝', desc: '引用文字', action: (e: Editor) => e.chain().focus().toggleBlockquote().run() },
  { label: '代码块', icon: '</>', desc: '代码片段', action: (e: Editor) => e.chain().focus().toggleCodeBlock().run() },
]

// -1 表示尚未通过键盘进入选择状态：此时 Enter 仍由 ProseMirror 处理（默认换行）。
// >= 0 表示用户已用方向键 / 鼠标 hover 选中某项，Enter 即应用对应命令。
const selectedIndex = ref(-1)
const visible = ref(false)

// 注意：FloatingMenu 的 shouldShow 签名内部用的是 @tiptap/core 的 Editor，
// 与 @tiptap/vue-3 的 Editor 类型有 private 成员差异，因此这里只取 view/state。
//
// 触发条件：当前顶级段落内容恰好为 "/"（slash command 模式）。
// 用户输入更多字符（如 "/h"）会让菜单消失，按需可后续扩展为前缀过滤。
function shouldShow({ view, state }: { view: EditorView; state: EditorState }) {
  if (!view.hasFocus()) return false
  const { $from, empty } = state.selection
  if (!empty) return false
  if ($from.depth !== 1) return false
  if ($from.parent.type.name !== 'paragraph') return false
  return $from.parent.textContent === '/'
}

// 删除当前段落里的 "/"（命令应用前必须先清掉触发字符，避免变成 "/标题"）
function clearSlash() {
  const { state } = props.editor
  const { $from } = state.selection
  if ($from.parent.textContent !== '/') return
  props.editor
    .chain()
    .focus()
    .deleteRange({ from: $from.start(), to: $from.end() })
    .run()
}

function runCommand(idx: number) {
  clearSlash()
  COMMANDS[idx].action(props.editor)
  selectedIndex.value = -1
}

function handleKeydown(e: KeyboardEvent) {
  if (!visible.value) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    e.stopPropagation()
    selectedIndex.value = selectedIndex.value < 0 ? 0 : (selectedIndex.value + 1) % COMMANDS.length
  } else if (e.key === 'ArrowUp') {
    if (selectedIndex.value < 0) return
    e.preventDefault()
    e.stopPropagation()
    selectedIndex.value = (selectedIndex.value - 1 + COMMANDS.length) % COMMANDS.length
  } else if (e.key === 'Enter' && !e.shiftKey) {
    if (selectedIndex.value < 0) return
    e.preventDefault()
    e.stopPropagation()
    runCommand(selectedIndex.value)
  } else if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    selectedIndex.value = -1
    // 删掉 "/" 让段落变空，shouldShow 自动返回 false → 菜单消失
    clearSlash()
  }
}

const tippyOpts = {
  duration: 100,
  placement: 'bottom-start' as const,
  offset: [0, 8] as [number, number],
  onShow: () => {
    visible.value = true
    selectedIndex.value = -1
  },
  onHide: () => {
    visible.value = false
    selectedIndex.value = -1
  },
}

onMounted(() => {
  // capture 阶段拦截，确保先于 ProseMirror 的 keydown 处理
  props.editor.view.dom.addEventListener('keydown', handleKeydown, true)
})

onBeforeUnmount(() => {
  props.editor.view.dom.removeEventListener('keydown', handleKeydown, true)
})
</script>

<template>
  <FloatingMenu
    :editor="editor"
    :should-show="shouldShow"
    :tippy-options="tippyOpts"
  >
    <div
      class="flex flex-col rounded-2xl py-1 shadow-xl w-56"
      style="
        background: var(--color-petal-50);
        border: 1px solid var(--color-sumi-200);
        box-shadow: 0 8px 32px rgba(232,85,138,0.12);
      "
      @mouseleave="selectedIndex = -1"
    >
      <div
        class="flex items-center justify-between px-3 py-1.5 text-xs font-semibold"
        style="color: var(--color-petal-400)"
      >
        <span>插入内容</span>
        <span class="text-[10px] font-normal opacity-70">↑↓ Enter</span>
      </div>
      <button
        v-for="(cmd, idx) in COMMANDS"
        :key="cmd.label"
        class="flex items-center gap-3 px-3 py-2 text-sm transition-colors text-left"
        :style="{
          color: 'var(--color-petal-900)',
          background: idx === selectedIndex ? 'var(--color-sumi-100)' : 'transparent',
        }"
        @mouseenter="selectedIndex = idx"
        @click="runCommand(idx)"
      >
        <span
          class="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl text-xs font-bold"
          style="background: var(--color-sumi-100); color: var(--color-sumi-600)"
        >{{ cmd.icon }}</span>
        <span>
          <span class="block font-medium">{{ cmd.label }}</span>
          <span class="block text-xs" style="color: var(--color-petal-400)">{{ cmd.desc }}</span>
        </span>
      </button>
    </div>
  </FloatingMenu>
</template>
