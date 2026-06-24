import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { getChapterContent } from '@/services/tauriApi'
import { loadProgress, saveProgress } from '@/services/localPersistence'
import { useBookStore } from '@/stores/bookStore'

export const useReaderStore = defineStore('reader', () => {
  const currentChapterIndex = shallowRef(0)
  const chapterContent = shallowRef('')
  const searchKeyword = shallowRef('')
  const scrollRatio = shallowRef(0)
  const isLoading = shallowRef(false)

  const currentChapter = computed(() => {
    const bookStore = useBookStore()
    return bookStore.currentChapters[currentChapterIndex.value] ?? null
  })

  const progressPercent = computed(() => {
    const bookStore = useBookStore()
    if (!bookStore.chapterCount) {
      return 0
    }

    return Math.min(
      100,
      ((currentChapterIndex.value + scrollRatio.value) / bookStore.chapterCount) * 100,
    )
  })

  async function loadChapter(index: number) {
    const bookStore = useBookStore()
    const book = bookStore.currentBook
    const chapter = bookStore.currentChapters[index]
    if (!book || !chapter) {
      return
    }

    isLoading.value = true
    try {
      const result = await getChapterContent(
        book.filePath,
        chapter.startOffset,
        chapter.endOffset,
      )
      currentChapterIndex.value = index
      chapterContent.value = result.content
      scrollRatio.value = 0
      saveProgress(book.id, { chapterIndex: index, scrollRatio: 0 })
    }
    finally {
      isLoading.value = false
    }
  }

  async function restoreProgress() {
    const bookStore = useBookStore()
    const book = bookStore.currentBook
    if (!book) {
      return
    }

    const progress = loadProgress(book.id)
    await loadChapter(progress?.chapterIndex ?? 0)
    scrollRatio.value = progress?.scrollRatio ?? 0
  }

  async function nextChapter() {
    const bookStore = useBookStore()
    if (currentChapterIndex.value < bookStore.chapterCount - 1) {
      await loadChapter(currentChapterIndex.value + 1)
    }
  }

  async function prevChapter() {
    if (currentChapterIndex.value > 0) {
      await loadChapter(currentChapterIndex.value - 1)
    }
  }

  async function gotoChapter(index: number) {
    const bookStore = useBookStore()
    const bounded = Math.min(Math.max(index, 0), Math.max(bookStore.chapterCount - 1, 0))
    await loadChapter(bounded)
  }

  function setSearchKeyword(keyword: string) {
    searchKeyword.value = keyword
  }

  function updateScrollRatio(nextRatio: number) {
    const bookStore = useBookStore()
    const book = bookStore.currentBook
    const bounded = Math.min(1, Math.max(0, nextRatio))
    scrollRatio.value = bounded

    if (book) {
      saveProgress(book.id, {
        chapterIndex: currentChapterIndex.value,
        scrollRatio: bounded,
      })
    }
  }

  return {
    currentChapter,
    currentChapterIndex,
    chapterContent,
    searchKeyword,
    scrollRatio,
    progressPercent,
    isLoading,
    loadChapter,
    restoreProgress,
    nextChapter,
    prevChapter,
    gotoChapter,
    setSearchKeyword,
    updateScrollRatio,
  }
})
