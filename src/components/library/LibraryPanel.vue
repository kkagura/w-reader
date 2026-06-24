<script setup lang="ts">
import type { BookRecord } from '@/types/book'

defineProps<{
  books: BookRecord[]
  currentBookId: string | null
}>()
</script>

<template>
  <aside class="library-panel" aria-label="Session library">
    <div class="library-panel__title">library</div>
    <div v-if="books.length" class="library-panel__list">
      <div
        v-for="book in books"
        :key="book.id"
        class="library-panel__item"
        :class="{ 'library-panel__item--active': book.id === currentBookId }"
      >
        <span class="library-panel__name">{{ book.title }}</span>
        <span class="library-panel__meta">{{ book.format }} / {{ book.encoding }}</span>
      </div>
    </div>
    <div v-else class="library-panel__empty">
      /open &lt;path&gt;
    </div>
  </aside>
</template>

<style scoped>
.library-panel {
  width: 230px;
  min-width: 190px;
  border-right: 1px solid var(--line);
  background: var(--side);
  overflow: hidden;
}

.library-panel__title {
  border-bottom: 1px solid var(--line);
  color: var(--accent);
  padding: 10px 12px;
  text-transform: uppercase;
}

.library-panel__list {
  display: flex;
  flex-direction: column;
}

.library-panel__item {
  display: grid;
  gap: 4px;
  border-bottom: 1px solid var(--line-soft);
  padding: 10px 12px;
}

.library-panel__item--active {
  background: var(--selection);
}

.library-panel__name {
  overflow: hidden;
  color: var(--text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.library-panel__meta,
.library-panel__empty {
  color: var(--muted);
  font-size: 12px;
}

.library-panel__empty {
  padding: 12px;
}
</style>
