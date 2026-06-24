export interface BookRecord {
  id: string
  title: string
  author?: string | null
  filePath: string
  fileHash: string
  format: string
  encoding: string
}

export interface Chapter {
  id: string
  title: string
  chapterIndex: number
  startOffset: number
  endOffset: number
}

export interface BookImportResult {
  book: BookRecord
  chapters: Chapter[]
}

export interface ChapterContent {
  content: string
}
