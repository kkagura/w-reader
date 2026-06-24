import type { useBookStore } from '@/stores/bookStore'
import type { useCommandStore } from '@/stores/commandStore'
import type { useReaderStore } from '@/stores/readerStore'
import type { useSettingsStore } from '@/stores/settingsStore'

export type CommandKind = 'command' | 'info' | 'success' | 'error'

export interface CommandOutput {
  id: string
  kind: CommandKind
  text: string
  createdAt: number
}

export interface ParsedCommand {
  name: string
  args: string[]
  raw: string
}

export interface CommandResult {
  kind?: CommandKind
  text: string
}

export interface ReaderCommand {
  name: string
  aliases?: string[]
  description: string
  usage: string
  execute: (ctx: CommandContext, args: string[]) => Promise<CommandResult>
}

export interface CommandContext {
  bookStore: ReturnType<typeof useBookStore>
  commandStore: ReturnType<typeof useCommandStore>
  readerStore: ReturnType<typeof useReaderStore>
  settingsStore: ReturnType<typeof useSettingsStore>
}
