<script setup lang="ts">
import { watch, onBeforeUnmount } from 'vue'
import { Extension, useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Link from '@tiptap/extension-link'
import { sanitizeUrl } from '@/utils/url'
import Typography from '@tiptap/extension-typography'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCursor from '@tiptap/extension-collaboration-cursor'
import type * as Y from 'yjs'
import type { HocuspocusProvider } from '@hocuspocus/provider'
import { useUserStore } from '@/stores/user'
import BubbleMenuBar from './BubbleMenuBar.vue'
import FloatingMenuBar from './FloatingMenuBar.vue'

const props = defineProps<{
  ydoc: Y.Doc
  provider: HocuspocusProvider
}>()

const userStore = useUserStore()

// 在 blockquote 内的空段落按 Enter 自动退出引用块（Notion / Google Docs 同款 UX）。
// Tiptap 默认行为是停留在 blockquote 内继续 split paragraph，导致用户无法回到正文。
const ExitBlockquote = Extension.create({
  name: 'exitBlockquote',
  priority: 200,
  addKeyboardShortcuts() {
    return {
      Enter: () => {
        const { state } = this.editor
        const { $from, empty } = state.selection
        if (!empty) return false
        if ($from.parent.type.name !== 'paragraph') return false
        if ($from.parent.content.size > 0) return false
        for (let depth = $from.depth; depth > 0; depth--) {
          if ($from.node(depth).type.name === 'blockquote') {
            return this.editor.chain().focus().lift('blockquote').run()
          }
        }
        return false
      },
    }
  },
})

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      history: false, // 必须禁用，Collaboration 自带 undo/redo
    }),
    ExitBlockquote,
    Placeholder.configure({
      placeholder: '开始写作，或输入 / 来插入内容…',
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    Link.configure({
      openOnClick: false,
      validate: (href: string) => sanitizeUrl(href) !== null,
    }),
    Typography,
    Collaboration.configure({ document: props.ydoc }),
    CollaborationCursor.configure({
      provider: props.provider as never,
      user: {
        name: userStore.profile.name,
        color: userStore.profile.color,
      },
    }),
  ],
})

watch(
  () => userStore.profile,
  (profile) => {
    editor.value?.commands.updateUser({ name: profile.name, color: profile.color })
  },
  { deep: true },
)

onBeforeUnmount(() => {
  editor.value?.destroy()
})
</script>

<template>
  <div class="relative h-full">
    <template v-if="editor">
      <BubbleMenuBar :editor="editor" />
      <FloatingMenuBar :editor="editor" />
    </template>
    <EditorContent :editor="editor" class="h-full" />
  </div>
</template>
