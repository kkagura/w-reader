import type { ParsedCommand } from '@/types/command'

export function parseCommand(raw: string): ParsedCommand {
  const trimmed = raw.trim()
  const normalized = trimmed.startsWith('/') ? trimmed.slice(1) : `search ${trimmed}`
  const tokens = tokenize(normalized)
  const [name = '', ...args] = tokens

  return {
    name: name.toLowerCase(),
    args,
    raw: trimmed,
  }
}

function tokenize(input: string) {
  const tokens: string[] = []
  let current = ''
  let quote: '"' | "'" | null = null

  for (const char of input) {
    if ((char === '"' || char === "'") && quote === null) {
      quote = char
      continue
    }

    if (char === quote) {
      quote = null
      continue
    }

    if (/\s/.test(char) && quote === null) {
      if (current) {
        tokens.push(current)
        current = ''
      }
      continue
    }

    current += char
  }

  if (current) {
    tokens.push(current)
  }

  return tokens
}
