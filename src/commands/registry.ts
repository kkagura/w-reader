import { parseCommand } from '@/commands/parser'
import type { CommandContext, CommandResult, ReaderCommand } from '@/types/command'
import type { ThemeName } from '@/types/settings'

const themeNames: ThemeName[] = ['mono', 'green', 'amber', 'light']

export const commands: ReaderCommand[] = [
  {
    name: 'help',
    aliases: ['h', '?'],
    description: 'Show available commands.',
    usage: '/help',
    async execute() {
      return {
        text: [
          'Commands:',
          '/open <absolute-path>  Open a TXT or MD file',
          '/next                  Go to next chapter',
          '/prev                  Go to previous chapter',
          '/goto <n|percent%>     Jump to chapter number or approximate percent',
          '/search <keyword>      Highlight keyword in current chapter',
          '/theme <mono|green|amber|light>',
          '/font <+|-|size>',
          '/library               List imported books in this session',
        ].join('\n'),
      }
    },
  },
  {
    name: 'open',
    aliases: ['o'],
    description: 'Open a local novel file.',
    usage: '/open <absolute-path>',
    async execute(ctx, args) {
      const path = args.join(' ')
      if (!path) {
        return { kind: 'error', text: 'Usage: /open <absolute-path>' }
      }

      const result = await ctx.bookStore.openBook(path)
      await ctx.readerStore.restoreProgress()
      return {
        kind: 'success',
        text: `Opened "${result.book.title}" (${result.chapters.length} chapters, ${result.book.encoding}).`,
      }
    },
  },
  {
    name: 'next',
    aliases: ['n'],
    description: 'Go to next chapter.',
    usage: '/next',
    async execute(ctx) {
      await ctx.readerStore.nextChapter()
      return chapterStatus(ctx)
    },
  },
  {
    name: 'prev',
    aliases: ['p'],
    description: 'Go to previous chapter.',
    usage: '/prev',
    async execute(ctx) {
      await ctx.readerStore.prevChapter()
      return chapterStatus(ctx)
    },
  },
  {
    name: 'goto',
    aliases: ['g'],
    description: 'Jump to a chapter or approximate percentage.',
    usage: '/goto <n|percent%>',
    async execute(ctx, args) {
      const target = args[0]
      const count = ctx.bookStore.chapterCount
      if (!target || count === 0) {
        return { kind: 'error', text: 'Usage: /goto <n|percent%>' }
      }

      if (target.endsWith('%')) {
        const percent = Number.parseFloat(target.slice(0, -1))
        if (Number.isNaN(percent)) {
          return { kind: 'error', text: 'Invalid percentage.' }
        }
        await ctx.readerStore.gotoChapter(Math.floor((Math.min(100, Math.max(0, percent)) / 100) * (count - 1)))
        return chapterStatus(ctx)
      }

      const chapterNumber = Number.parseInt(target, 10)
      if (Number.isNaN(chapterNumber)) {
        return { kind: 'error', text: 'Invalid chapter number.' }
      }

      await ctx.readerStore.gotoChapter(chapterNumber - 1)
      return chapterStatus(ctx)
    },
  },
  {
    name: 'search',
    aliases: ['s'],
    description: 'Highlight text in current chapter.',
    usage: '/search <keyword>',
    async execute(ctx, args) {
      const keyword = args.join(' ')
      ctx.readerStore.setSearchKeyword(keyword)
      return {
        text: keyword ? `Search highlight: "${keyword}".` : 'Search cleared.',
      }
    },
  },
  {
    name: 'theme',
    aliases: ['t'],
    description: 'Switch UI theme.',
    usage: '/theme <mono|green|amber|light>',
    async execute(ctx, args) {
      const theme = args[0] as ThemeName | undefined
      if (!theme || !themeNames.includes(theme)) {
        return { kind: 'error', text: `Usage: /theme ${themeNames.join('|')}` }
      }

      ctx.settingsStore.setTheme(theme)
      return { kind: 'success', text: `Theme set to ${theme}.` }
    },
  },
  {
    name: 'font',
    aliases: ['f'],
    description: 'Adjust reader font size.',
    usage: '/font <+|-|size>',
    async execute(ctx, args) {
      const value = args[0]
      if (value === '+') {
        ctx.settingsStore.adjustFont(1)
      }
      else if (value === '-') {
        ctx.settingsStore.adjustFont(-1)
      }
      else {
        const size = Number.parseInt(value ?? '', 10)
        if (Number.isNaN(size)) {
          return { kind: 'error', text: 'Usage: /font <+|-|size>' }
        }
        ctx.settingsStore.setFontSize(size)
      }

      return { kind: 'success', text: `Font size: ${ctx.settingsStore.fontSize}px.` }
    },
  },
  {
    name: 'library',
    aliases: ['ls'],
    description: 'List imported books.',
    usage: '/library',
    async execute(ctx) {
      if (!ctx.bookStore.books.length) {
        return { text: 'Library is empty in this session. Use /open <path>.' }
      }

      return {
        text: ctx.bookStore.books
          .map((book, index) => `${index + 1}. ${book.title}  ${book.filePath}`)
          .join('\n'),
      }
    },
  },
]

export async function executeCommand(raw: string, ctx: CommandContext) {
  const parsed = parseCommand(raw)
  if (!parsed.name) {
    return
  }

  ctx.commandStore.remember(raw)
  ctx.commandStore.pushOutput(`> ${raw}`, 'command')

  const command = commands.find(item =>
    item.name === parsed.name || item.aliases?.includes(parsed.name),
  )

  if (!command) {
    ctx.commandStore.pushOutput(`Unknown command: ${parsed.name}. Type /help.`, 'error')
    return
  }

  try {
    const result = await command.execute(ctx, parsed.args)
    pushResult(ctx, result)
  }
  catch (error) {
    ctx.commandStore.pushOutput(error instanceof Error ? error.message : String(error), 'error')
  }
}

function pushResult(ctx: CommandContext, result: CommandResult) {
  ctx.commandStore.pushOutput(result.text, result.kind ?? 'info')
}

function chapterStatus(ctx: CommandContext): CommandResult {
  const chapter = ctx.readerStore.currentChapter
  if (!chapter) {
    return { kind: 'error', text: 'No book is open.' }
  }

  return {
    kind: 'success',
    text: `Chapter ${chapter.chapterIndex + 1}/${ctx.bookStore.chapterCount}: ${chapter.title}`,
  }
}
