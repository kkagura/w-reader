<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, onUnmounted, useTemplateRef } from 'vue'
import { executeCommand } from '@/commands/registry'
import LibraryPanel from '@/components/library/LibraryPanel.vue'
import ReaderViewport from '@/components/reader/ReaderViewport.vue'
import CommandHistory from '@/components/terminal/CommandHistory.vue'
import CommandInput from '@/components/terminal/CommandInput.vue'
import StatusBar from '@/components/terminal/StatusBar.vue'
import { useBookStore } from '@/stores/bookStore'
import { useCommandStore } from '@/stores/commandStore'
import { useReaderStore } from '@/stores/readerStore'
import { useSettingsStore } from '@/stores/settingsStore'

const bookStore = useBookStore()
const commandStore = useCommandStore()
const readerStore = useReaderStore()
const settingsStore = useSettingsStore()

const commandInput = useTemplateRef<InstanceType<typeof CommandInput>>('commandInput')

const { books, currentBook, currentChapters, chapterCount, isImporting } = storeToRefs(bookStore)
const {
  chapterContent,
  currentChapter,
  currentChapterIndex,
  isLoading,
  progressPercent,
  searchKeyword,
} = storeToRefs(readerStore)
const { outputs, input, history } = storeToRefs(commandStore)
const { fontSize, lineHeight, readerWidth, theme } = storeToRefs(settingsStore)

const shellClass = computed(() => ['terminal-shell', `theme-${theme.value}`])
const workspaceLabel = computed(() => currentBook.value?.filePath ?? 'no workspace')

async function submitCommand(command: string) {
  const value = command.trim()
  if (!value) {
    return
  }

  input.value = ''
  await executeCommand(value, {
    bookStore,
    commandStore,
    readerStore,
    settingsStore,
  })
}

async function handleKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const isTyping = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'

  if (event.ctrlKey && event.key.toLowerCase() === 'l') {
    event.preventDefault()
    commandInput.value?.focus()
    return
  }

  if (event.key === 'ArrowRight' && !isTyping) {
    event.preventDefault()
    await readerStore.nextChapter()
  }

  if (event.key === 'ArrowLeft' && !isTyping) {
    event.preventDefault()
    await readerStore.prevChapter()
  }

  if (event.ctrlKey && event.key.toLowerCase() === 'f') {
    event.preventDefault()
    input.value = '/search '
    commandInput.value?.focus()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  commandInput.value?.focus()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div :class="shellClass">
    <header class="terminal-header">
      <div class="terminal-brand">
        <span class="terminal-prompt">w-reader</span>
        <span class="terminal-version">v0.1.0</span>
      </div>
      <div class="terminal-workspace">
        workspace: {{ workspaceLabel }}
      </div>
    </header>

    <section class="terminal-output">
      <CommandHistory :outputs="outputs" />
    </section>

    <main class="terminal-main">
      <LibraryPanel
        :books="books"
        :current-book-id="currentBook?.id ?? null"
      />
      <ReaderViewport
        :book="currentBook"
        :chapter="currentChapter"
        :chapter-count="chapterCount"
        :chapter-content="chapterContent"
        :font-size="fontSize"
        :is-loading="isLoading || isImporting"
        :line-height="lineHeight"
        :reader-width="readerWidth"
        :search-keyword="searchKeyword"
        @scroll-progress="readerStore.updateScrollRatio"
      />
    </main>

    <StatusBar
      :book="currentBook"
      :chapter="currentChapter"
      :chapter-count="chapterCount"
      :chapter-index="currentChapterIndex"
      :font-size="fontSize"
      :progress-percent="progressPercent"
      :search-keyword="searchKeyword"
      :theme="theme"
    />

    <CommandInput
      ref="commandInput"
      v-model="input"
      :history="history"
      :is-busy="isLoading || isImporting"
      @submit="submitCommand"
    />
  </div>
</template>
