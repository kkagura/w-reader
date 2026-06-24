import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { openBookFile } from '@/services/tauriApi'
import type { BookRecord, Chapter } from '@/types/book'

export const useBookStore = defineStore('book', () => {
  const books = shallowRef<BookRecord[]>([])
  const currentBook = shallowRef<BookRecord | null>(null)
  const currentChapters = shallowRef<Chapter[]>([])
  const isImporting = shallowRef(false)

  const currentBookId = computed(() => currentBook.value?.id ?? null)
  const chapterCount = computed(() => currentChapters.value.length)

  async function openBook(path: string) {
    isImporting.value = true
    try {
      const result = await openBookFile(path)
      currentBook.value = result.book
      currentChapters.value = result.chapters

      if (!books.value.some(book => book.id === result.book.id)) {
        books.value = [result.book, ...books.value]
      }

      return result
    }
    finally {
      isImporting.value = false
    }
  }

  return {
    books,
    currentBook,
    currentBookId,
    currentChapters,
    chapterCount,
    isImporting,
    openBook,
  }
})
