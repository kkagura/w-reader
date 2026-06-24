import { defineStore } from 'pinia'
import { computed, shallowRef, watch } from 'vue'
import { loadSettings, saveSettings } from '@/services/localPersistence'
import type { AppSettings, ThemeName } from '@/types/settings'

const persisted = loadSettings()

export const useSettingsStore = defineStore('settings', () => {
  const theme = shallowRef<ThemeName>(persisted.theme ?? 'amber')
  const fontSize = shallowRef(persisted.fontSize ?? 18)
  const lineHeight = shallowRef(persisted.lineHeight ?? 1.78)
  const readerWidth = shallowRef(persisted.readerWidth ?? 760)

  const settings = computed<AppSettings>(() => ({
    theme: theme.value,
    fontSize: fontSize.value,
    lineHeight: lineHeight.value,
    readerWidth: readerWidth.value,
  }))

  function setTheme(nextTheme: ThemeName) {
    theme.value = nextTheme
  }

  function setFontSize(nextSize: number) {
    fontSize.value = Math.min(28, Math.max(14, nextSize))
  }

  function adjustFont(delta: number) {
    setFontSize(fontSize.value + delta)
  }

  watch(settings, value => saveSettings(value), { deep: true })

  return {
    theme,
    fontSize,
    lineHeight,
    readerWidth,
    settings,
    setTheme,
    setFontSize,
    adjustFont,
  }
})
