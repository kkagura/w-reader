<script setup lang="ts">
import { computed } from 'vue'
import type { BookRecord, Chapter } from '@/types/book'
import type { ThemeName } from '@/types/settings'

const props = defineProps<{
  book: BookRecord | null
  chapter: Chapter | null
  chapterCount: number
  chapterIndex: number
  fontSize: number
  progressPercent: number
  searchKeyword: string
  theme: ThemeName
}>()

const chapterLabel = computed(() => {
  if (!props.chapter) {
    return 'chapter: none'
  }

  return `chapter: ${props.chapterIndex + 1}/${props.chapterCount}`
})
</script>

<template>
  <footer class="status-bar">
    <span>{{ book?.title ?? 'no book' }}</span>
    <span>{{ chapterLabel }}</span>
    <span>{{ progressPercent.toFixed(1) }}%</span>
    <span>theme: {{ theme }}</span>
    <span>font: {{ fontSize }}px</span>
    <span v-if="searchKeyword">search: {{ searchKeyword }}</span>
  </footer>
</template>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 32px;
  overflow: hidden;
  border-top: 1px solid var(--line);
  background: var(--panel);
  color: var(--muted);
  padding: 0 14px;
  white-space: nowrap;
}

.status-bar span {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
