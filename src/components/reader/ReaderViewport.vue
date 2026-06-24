<script setup lang="ts">
import { computed, nextTick, watch, useTemplateRef } from 'vue'
import type { BookRecord, Chapter } from '@/types/book'

const props = defineProps<{
  book: BookRecord | null
  chapter: Chapter | null
  chapterCount: number
  chapterContent: string
  fontSize: number
  isLoading: boolean
  lineHeight: number
  readerWidth: number
  searchKeyword: string
}>()

const emit = defineEmits<{
  scrollProgress: [ratio: number]
}>()

const viewport = useTemplateRef<HTMLElement>('viewport')

const paragraphs = computed(() => {
  const content = props.chapterContent.trim()
  if (!content) {
    return []
  }

  return content.split(/\n{2,}|\r?\n/).filter(Boolean)
})

const readerStyle = computed(() => ({
  fontSize: `${props.fontSize}px`,
  lineHeight: String(props.lineHeight),
  maxWidth: `${props.readerWidth}px`,
}))

const highlightedParagraphs = computed(() => {
  const keyword = props.searchKeyword.trim()
  if (!keyword) {
    return paragraphs.value.map(text => [{ text, match: false }])
  }

  const lowerKeyword = keyword.toLowerCase()
  return paragraphs.value.map((text) => {
    const segments: Array<{ text: string, match: boolean }> = []
    let cursor = 0
    let index = text.toLowerCase().indexOf(lowerKeyword)

    while (index >= 0) {
      if (index > cursor) {
        segments.push({ text: text.slice(cursor, index), match: false })
      }

      segments.push({ text: text.slice(index, index + keyword.length), match: true })
      cursor = index + keyword.length
      index = text.toLowerCase().indexOf(lowerKeyword, cursor)
    }

    if (cursor < text.length) {
      segments.push({ text: text.slice(cursor), match: false })
    }

    return segments
  })
})

function handleScroll() {
  const element = viewport.value
  if (!element) {
    return
  }

  const scrollable = element.scrollHeight - element.clientHeight
  emit('scrollProgress', scrollable <= 0 ? 0 : element.scrollTop / scrollable)
}

watch(
  () => props.chapter?.id,
  async () => {
    await nextTick()
    if (viewport.value) {
      viewport.value.scrollTop = 0
    }
  },
)
</script>

<template>
  <section ref="viewport" class="reader-viewport" @scroll="handleScroll">
    <div v-if="isLoading" class="reader-viewport__empty">
      reading file...
    </div>

    <div v-else-if="!book" class="reader-viewport__empty">
      <div class="reader-viewport__boot">
        <span>w-reader boot sequence complete</span>
        <span>mount a novel with /open "D:\Books\novel.txt"</span>
        <span>commands: /help /theme amber /font +</span>
      </div>
    </div>

    <article v-else class="reader-viewport__content" :style="readerStyle">
      <header class="reader-viewport__chapter">
        <span>[{{ book.title }}]</span>
        <span>{{ chapter?.title ?? 'No chapter' }}</span>
      </header>

      <div class="reader-viewport__rule" />

      <p
        v-for="(segments, index) in highlightedParagraphs"
        :key="`${chapter?.id ?? 'chapter'}-${index}`"
        class="reader-viewport__paragraph"
      >
        <span
          v-for="(segment, segmentIndex) in segments"
          :key="segmentIndex"
          :class="{ 'reader-viewport__match': segment.match }"
        >{{ segment.text }}</span>
      </p>

      <div class="reader-viewport__rule" />
      <div class="reader-viewport__end">
        end chapter {{ chapter ? chapter.chapterIndex + 1 : 0 }} / {{ chapterCount }}
      </div>
    </article>
  </section>
</template>

<style scoped>
.reader-viewport {
  min-width: 0;
  flex: 1;
  overflow: auto;
  background:
    linear-gradient(to bottom, var(--scanline), transparent 1px) 0 0 / 100% 4px,
    var(--bg);
}

.reader-viewport__content {
  width: calc(100% - 48px);
  margin: 0 auto;
  padding: 28px 0 42px;
  color: var(--text);
}

.reader-viewport__chapter {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--accent);
  margin-bottom: 14px;
}

.reader-viewport__rule {
  height: 1px;
  background: var(--line);
  margin: 14px 0 22px;
}

.reader-viewport__paragraph {
  margin: 0 0 1.05em;
  white-space: pre-wrap;
  word-break: break-word;
}

.reader-viewport__match {
  background: var(--match);
  color: var(--match-text);
}

.reader-viewport__end,
.reader-viewport__empty {
  color: var(--muted);
}

.reader-viewport__empty {
  display: grid;
  min-height: 100%;
  place-items: center;
  padding: 28px;
}

.reader-viewport__boot {
  display: grid;
  gap: 10px;
  max-width: 560px;
}
</style>
