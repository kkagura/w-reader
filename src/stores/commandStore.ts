import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import type { CommandKind, CommandOutput } from '@/types/command'

export const useCommandStore = defineStore('command', () => {
  const input = shallowRef('')
  const history = shallowRef<string[]>([])
  const outputs = shallowRef<CommandOutput[]>([
    {
      id: crypto.randomUUID(),
      kind: 'info',
      text: 'w-reader v0.1.0 ready. Type /help to list commands.',
      createdAt: Date.now(),
    },
  ])

  function pushOutput(text: string, kind: CommandKind = 'info') {
    outputs.value = [
      ...outputs.value,
      {
        id: crypto.randomUUID(),
        kind,
        text,
        createdAt: Date.now(),
      },
    ].slice(-120)
  }

  function remember(command: string) {
    if (!command.trim()) {
      return
    }
    history.value = [command, ...history.value.filter(item => item !== command)].slice(0, 40)
  }

  return {
    input,
    history,
    outputs,
    pushOutput,
    remember,
  }
})
