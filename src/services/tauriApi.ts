import { invoke } from '@tauri-apps/api/core'
import type { BookImportResult, ChapterContent } from '@/types/book'

export function openBookFile(path: string) {
  return invoke<BookImportResult>('open_book_file', { path })
}

export function getChapterContent(path: string, startOffset: number, endOffset: number) {
  return invoke<ChapterContent>('get_chapter_content', {
    path,
    startOffset,
    endOffset,
  })
}
