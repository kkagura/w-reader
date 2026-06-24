export type ThemeName = 'mono' | 'green' | 'amber' | 'light'

export interface AppSettings {
  theme: ThemeName
  fontSize: number
  lineHeight: number
  readerWidth: number
}
