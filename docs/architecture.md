# W Reader 架构设计文档

## 1. 项目目标

W Reader 是一个 Windows 桌面端小说阅读器。它的核心体验不是传统阅读软件，而是一个“看起来像 Agent CLI 工具”的终端风格阅读界面：用户可以通过命令、快捷键和极简终端 UI 完成打开小说、阅读、跳章、搜索、书签和主题切换等操作。

## 2. 设计原则

- 轻量：桌面端程序启动快、体积小、资源占用低。
- 本地优先：小说文件、阅读进度、书签和设置默认保存在本机。
- 终端拟态：界面视觉和交互接近 CLI，但阅读体验要比真实终端更舒适。
- 可扩展：命令系统、解析器、主题和阅读格式要方便后续扩展。
- 隐私友好：不默认上传用户书籍、阅读记录或笔记。

## 3. 推荐技术栈

### 3.1 桌面端框架

使用 Tauri 2。

原因：

- Windows 打包体积比 Electron 小。
- 内存占用更低。
- Rust 后端适合处理本地文件、编码识别、SQLite、目录扫描等系统能力。
- 前端可自由构建终端风格 UI。

### 3.2 前端

推荐：

- Vue 3
- TypeScript
- Pinia
- UnoCSS 或普通 CSS

也可以替换为 React + Zustand，但本文档默认使用 Vue 3 方案。

### 3.3 本地存储

推荐使用 SQLite。

存储内容：

- 书籍元信息
- 章节索引
- 阅读进度
- 书签
- 用户设置
- 最近打开记录

V0.1 初版取舍：

- 暂不引入 SQLite，先用前端 `localStorage` 保存设置和阅读进度。
- 书库在 V0.1 中仅保留当前会话已打开书籍，不做跨启动完整恢复。
- SQLite、完整书库持久化、书签持久化延后到 V0.2。
- 该取舍用于先完成“打开本地小说、章节识别、终端风格阅读、命令跳转”的核心闭环。

### 3.4 文件处理

由 Tauri Rust 后端负责：

- 本地文件读取
- 编码识别
- 文本转 UTF-8
- 文件 hash
- 大文件分块读取
- 目录扫描

前端负责：

- 阅读状态管理
- 页面渲染
- 命令解析和交互
- 主题和布局

## 4. 总体架构

```text
w-reader
├─ src/
│  ├─ app/
│  │  ├─ App.vue
│  │  └─ router.ts          # V0.1 暂不启用路由，后续多视图再引入
│  ├─ components/
│  │  ├─ terminal/
│  │  │  ├─ TerminalShell.vue
│  │  │  ├─ CommandInput.vue
│  │  │  ├─ CommandHistory.vue
│  │  │  └─ StatusBar.vue
│  │  ├─ reader/
│  │  │  ├─ ReaderViewport.vue
│  │  │  ├─ ChapterView.vue
│  │  │  ├─ SearchHighlight.vue
│  │  │  └─ BookmarkMarker.vue
│  │  └─ library/
│  │     ├─ LibraryPanel.vue
│  │     └─ BookList.vue
│  ├─ commands/
│  │  ├─ registry.ts
│  │  ├─ parser.ts
│  │  └─ handlers/
│  ├─ services/
│  │  ├─ bookService.ts
│  │  ├─ readerService.ts
│  │  ├─ chapterService.ts
│  │  ├─ settingsService.ts
│  │  └─ tauriApi.ts
│  ├─ stores/
│  │  ├─ bookStore.ts
│  │  ├─ readerStore.ts
│  │  ├─ commandStore.ts
│  │  └─ settingsStore.ts
│  ├─ styles/
│  │  ├─ base.css
│  │  ├─ terminal.css
│  │  └─ themes.css
│  └─ types/
│     ├─ book.ts
│     ├─ command.ts
│     └─ settings.ts
├─ src-tauri/
│  ├─ src/
│  │  ├─ main.rs
│  │  ├─ commands/
│  │  │  ├─ file.rs
│  │  │  ├─ book.rs
│  │  │  ├─ database.rs
│  │  │  └─ settings.rs
│  │  ├─ parser/
│  │  │  ├─ txt.rs
│  │  │  ├─ chapter.rs
│  │  │  └─ encoding.rs
│  │  └─ storage/
│  │     ├─ db.rs
│  │     └─ migrations.rs
│  └─ tauri.conf.json
├─ docs/
│  └─ architecture.md
└─ package.json
```

## 5. 核心模块

### 5.1 Terminal Shell

终端外壳是应用主界面。

职责：

- 呈现类似 CLI 的整体布局。
- 管理命令输出区域。
- 管理底部命令输入框。
- 显示当前工作状态。
- 承载小说正文阅读区。

建议布局：

```text
┌──────────────────────────────────────────────────────────────┐
│ w-reader v0.1.0                       workspace: D:\Novels  │
├──────────────────────────────────────────────────────────────┤
│ > open 三体.txt                                             │
│                                                              │
│ [三体] Chapter 01 - 科学边界                                 │
│ ──────────────────────────────────────────────────────────── │
│                                                              │
│   小说正文内容...                                             │
│                                                              │
│ ──────────────────────────────────────────────────────────── │
│ line 128 / 4892    12.4%    mode: reading    theme: amber    │
├──────────────────────────────────────────────────────────────┤
│ >                                                            │
└──────────────────────────────────────────────────────────────┘
```

### 5.2 Reader Viewport

阅读视口负责小说内容展示。

职责：

- 渲染当前章节正文。
- 支持滚动阅读和翻页阅读。
- 同步阅读进度。
- 支持搜索高亮。
- 支持书签定位。
- 支持字号、行高、正文宽度调整。

实现建议：

- 不使用真实终端模拟器。
- 使用 HTML/CSS 构建终端风格。
- 正文容器使用普通滚动容器，保证长文本阅读和选择体验。
- 使用虚拟列表或分段渲染优化超长章节。

### 5.3 Command System

命令系统是产品差异化核心。

命令格式：

```text
/open <file>
/library
/next
/prev
/goto <chapter|percentage>
/search <keyword>
/bookmark [note]
/theme <name>
/font <+|-|size>
/help
```

命令注册结构：

```ts
export interface ReaderCommand {
  name: string
  aliases?: string[]
  description: string
  usage: string
  execute: (ctx: CommandContext, args: string[]) => Promise<CommandResult>
}
```

命令执行流程：

```text
用户输入
  ↓
命令解析 parser
  ↓
命令注册表 registry
  ↓
具体 handler
  ↓
调用 store / service / tauri command
  ↓
输出命令结果
  ↓
刷新 UI
```

### 5.4 Library

书库模块负责管理已导入小说。

职责：

- 添加单本小说。
- 扫描目录。
- 展示最近阅读。
- 防止重复导入。
- 打开上次阅读位置。
- 删除书库记录，但默认不删除原文件。

### 5.5 Parser

解析模块负责将本地文件转换成可阅读的章节结构。

MVP 支持：

- `.txt`
- `.md`

后续支持：

- `.epub`

TXT 章节识别规则：

```text
第1章 标题
第 1 章 标题
第一章 标题
第十二章 标题
Chapter 1
CHAPTER 1
卷一
```

无章节时：

- 按固定字数切片。
- 默认每 3000 到 5000 字生成一个虚拟章节。

### 5.6 Storage

本地存储负责持久化用户数据。

推荐 SQLite 数据模型如下。

V0.1 已实现的轻量存储：

```text
localStorage
├─ w-reader:settings
└─ w-reader:progress:<bookId>
```

其中：

- `w-reader:settings` 保存主题、字号、行高和阅读宽度。
- `w-reader:progress:<bookId>` 保存当前章节索引和章节内滚动比例。

V0.2 起应迁移到 SQLite，并补齐书库、章节索引和书签持久化。

#### books

```sql
CREATE TABLE books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  file_path TEXT NOT NULL,
  file_hash TEXT NOT NULL,
  format TEXT NOT NULL,
  encoding TEXT,
  created_at TEXT NOT NULL,
  last_read_at TEXT
);
```

#### chapters

```sql
CREATE TABLE chapters (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  title TEXT NOT NULL,
  chapter_index INTEGER NOT NULL,
  start_offset INTEGER NOT NULL,
  end_offset INTEGER NOT NULL,
  FOREIGN KEY(book_id) REFERENCES books(id)
);
```

#### reading_progress

```sql
CREATE TABLE reading_progress (
  book_id TEXT PRIMARY KEY,
  chapter_index INTEGER NOT NULL,
  scroll_offset REAL NOT NULL DEFAULT 0,
  percentage REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(book_id) REFERENCES books(id)
);
```

#### bookmarks

```sql
CREATE TABLE bookmarks (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  chapter_index INTEGER NOT NULL,
  offset INTEGER NOT NULL,
  excerpt TEXT,
  note TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(book_id) REFERENCES books(id)
);
```

#### settings

```sql
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

## 6. 前后端通信

前端通过 Tauri command 调用后端能力。

建议命令：

```rust
open_book_file(path: String) -> Result<BookImportResult, String>
scan_book_directory(path: String) -> Result<Vec<BookImportResult>, String>
get_chapter_content(book_id: String, chapter_index: i32) -> Result<ChapterContent, String>
save_reading_progress(progress: ReadingProgressInput) -> Result<(), String>
get_reading_progress(book_id: String) -> Result<Option<ReadingProgress>, String>
create_bookmark(input: BookmarkInput) -> Result<Bookmark, String>
search_in_book(book_id: String, keyword: String) -> Result<Vec<SearchResult>, String>
get_settings() -> Result<AppSettings, String>
save_settings(settings: AppSettings) -> Result<(), String>
```

前端统一封装：

```ts
// src/services/tauriApi.ts
import { invoke } from '@tauri-apps/api/core'

export function openBookFile(path: string) {
  return invoke<BookImportResult>('open_book_file', { path })
}
```

## 7. 状态管理

建议拆分为四类 store。

### bookStore

管理书库和当前书籍。

状态：

- `books`
- `currentBook`
- `recentBooks`
- `isImporting`

### readerStore

管理阅读状态。

状态：

- `currentChapter`
- `chapterContent`
- `progress`
- `scrollOffset`
- `searchKeyword`
- `searchResults`

### commandStore

管理命令输入和输出。

状态：

- `input`
- `history`
- `outputs`
- `suggestions`

### settingsStore

管理用户设置。

状态：

- `theme`
- `fontSize`
- `lineHeight`
- `readerWidth`
- `pageMode`

## 8. UI 主题

内置主题建议：

### mono

```text
background: #0b0d0e
foreground: #d7dadc
muted: #7c858d
accent: #aeb6bf
```

### green

```text
background: #050807
foreground: #8fffa7
muted: #4d8f5f
accent: #c1ffd0
```

### amber

```text
background: #100c05
foreground: #f4c76b
muted: #9d7c3f
accent: #ffe0a3
```

### light

```text
background: #f5f2eb
foreground: #1f2328
muted: #6b7280
accent: #2f6f9f
```

## 9. 快捷键设计

```text
Space       下一屏
PageDown    下一屏
PageUp      上一屏
ArrowRight  下一章
ArrowLeft   上一章
Ctrl+O      打开文件
Ctrl+L      聚焦命令输入
Ctrl+F      搜索
Ctrl+B      添加书签
Esc         关闭面板或退出当前输入状态
```

## 10. MVP 范围

第一阶段只做核心闭环。

功能：

- Windows 桌面应用。
- 打开 `.txt` 小说。
- 自动识别编码。
- 自动识别章节。
- 终端风格阅读界面。
- `/open`、`/next`、`/prev`、`/goto`、`/search`、`/theme`、`/help` 命令。
- 快捷键翻页和跳章。
- 自动保存阅读进度。
- 基础书库。
- 主题、字号、行高设置。

不做：

- 账号系统。
- 云同步。
- AI 总结。
- 插件系统。
- EPUB 高级排版。
- 复杂笔记系统。

## 11. 后续演进

### 第二阶段

- EPUB 支持。
- 全书搜索索引。
- 书签管理面板。
- 命令自动补全。
- 最近命令历史。
- 目录面板。

### 第三阶段

- 阅读统计。
- 主题自定义。
- 多窗口阅读。
- 目录批量扫描。
- 插件式格式解析器。

### 第四阶段

- 可选 AI 能力：章节摘要、人物关系、剧情回顾。
- 可选同步能力：WebDAV、本地局域网同步。
- 可选导出能力：书签和笔记导出 Markdown。

## 12. 风险与取舍

### 真实终端模拟器 vs 自定义终端 UI

不建议使用 xterm.js 作为核心阅读界面。

原因：

- 小说正文不是命令输出，长文本排版要求更高。
- 搜索高亮、书签定位、正文选择、滚动同步更适合普通 DOM。
- 真实终端会限制阅读体验。

推荐用 HTML/CSS 模拟终端观感。

### TXT 编码兼容

中文小说常见编码包括 UTF-8、GBK、GB18030。编码识别需要放在后端处理，避免前端读取大文件时出现乱码和性能问题。

### 大文件性能

不应一次性把全书正文全部塞进前端状态。

建议：

- 导入时生成章节索引。
- 阅读时按章节读取。
- 超长章节分段渲染。
- 搜索可先做朴素搜索，后续再做索引。

## 13. 推荐开发顺序

1. 初始化 Tauri + Vue 3 + TypeScript 项目。
2. 完成终端风格主界面静态布局。
3. 实现命令输入、历史和输出。
4. 实现打开本地 TXT 文件。
5. 实现编码识别和正文读取。
6. 实现章节识别。
7. 实现阅读视口和章节切换。
8. 实现 SQLite 存储。
9. 实现阅读进度保存和恢复。
10. 实现搜索、书签、主题和字号设置。
11. 打包 Windows 安装包。

## 14. 验收标准

MVP 完成时应满足：

- 用户可以在 Windows 上启动应用。
- 用户可以打开一本本地 TXT 小说。
- 应用能正确显示中文正文，无明显乱码。
- 应用能识别常见章节标题。
- 用户可以通过命令和快捷键切换章节。
- 关闭应用后再次打开能恢复上次阅读位置。
- 界面第一眼看起来像 CLI 工具，而不是普通小说阅读器。
- 长章节滚动没有明显卡顿。
