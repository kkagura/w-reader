import type { AppSettings } from '@/types/settings'

const SETTINGS_KEY = 'w-reader:settings'
const PROGRESS_KEY = 'w-reader:progress'

export interface StoredProgress {
  chapterIndex: number
  scrollRatio: number
}

export function loadSettings(): Partial<AppSettings> {
  const raw = localStorage.getItem(SETTINGS_KEY)
  if (!raw) {
    return {}
  }

  try {
    return JSON.parse(raw) as Partial<AppSettings>
  }
  catch {
    return {}
  }
}

export function saveSettings(settings: AppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function loadProgress(bookId: string): StoredProgress | null {
  const raw = localStorage.getItem(`${PROGRESS_KEY}:${bookId}`)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as StoredProgress
  }
  catch {
    return null
  }
}

export function saveProgress(bookId: string, progress: StoredProgress) {
  localStorage.setItem(`${PROGRESS_KEY}:${bookId}`, JSON.stringify(progress))
}
