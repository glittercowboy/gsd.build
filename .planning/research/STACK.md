# Technology Stack

**Project:** GSD IDE
**Researched:** 2026-01-31
**Confidence:** HIGH (verified from source repositories)

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Electron | 33.x+ | Desktop app framework | Pi ecosystem is Node/TypeScript. Electron 33 uses Node 20.18.x, TypeScript 5.8+. Better-sqlite3 has prebuilts for Node 20-25. |
| Node.js | 20.x+ (via Electron) | JavaScript runtime | Required by Electron. Pi mono requires >=20.0.0. All native modules support Node 20+. |
| TypeScript | 5.9.x | Type-safe development | Pi mono uses 5.7.3, Electron uses 5.8.3, OpenClaw uses 5.9.3. Use 5.9.x for best compatibility. |
| Monaco Editor | 0.55.1 | Code editor | Latest stable. Already ESM, builds to both min (UMD) and esm. Import via `monaco-editor/esm/vs/editor/editor.main.js`. |

### Pi Agent Integration

**Reuse from pi-mono/packages:**

| Package | Version | Purpose | Integration |
|---------|---------|---------|-------------|
| `@mariozechner/pi-ai` | 0.50.7 | Unified LLM API | Handles Anthropic, OpenAI, Google, Bedrock providers. Includes model discovery. |
| `@mariozechner/pi-agent-core` | 0.50.7 | Transport abstraction | State management, attachment support. Use for agent lifecycle. |
| `@mariozechner/pi-coding-agent` | 0.50.7 | Coding agent with tools | Read, bash, edit, write tools. Session management. Hook system. |
| `@mariozechner/pi-tui` | 0.50.7 | Terminal UI library | Differential rendering, text editor. Reuse for terminal integration in IDE. |

**What to use:**
- Pi packages are already built for ESM (`"type": "module"`)
- Import directly: `import { Agent } from '@mariozechner/pi-agent-core'`
- Pi's hook system for tool interception (memory injection points)
- Pi's session management for state recovery
- All tools (read, bash, edit, write) come from pi-coding-agent

**What NOT to reuse:**
- Pi's CLI entry points (we're building IDE UI, not TUI)
- Pi's mom package (Slack bot - we're using Telegram via OpenClaw)
- Pi's TUI rendering (we have Electron UI + Monaco)

### Memory System (Infinite Memory Spec)

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| LanceDB | 0.24.1+ | Vector database | Semantic similarity search. Native Node bindings via napi-rs. Supports Node >=18. Embedded, no server. |
| Kuzu | 0.0.1+ | Graph database | Entity relationships. Native addon via cmake-js. In-process like SQLite. |
| better-sqlite3 | 12.6.2 | Key-value store | Facts, metadata, history. Fastest Node SQLite. Prebuilts for Node 20-25. |

**Native module bundling:**
- All three are native Node modules (`.node` files)
- Use `@electron/rebuild` to recompile for Electron's ABI
- LanceDB uses napi-rs (cross-platform, stable ABI)
- Kuzu uses cmake-js + node-addon-api
- better-sqlite3 uses node-gyp with prebuild-install fallback

**Bundling strategy:**
1. Install deps: `npm install @lancedb/lancedb kuzu better-sqlite3`
2. After install: `npx @electron/rebuild` (rebuilds all native modules for Electron)
3. Package with electron-builder: native modules bundled automatically
4. electron-builder handles platform-specific .node files

### Telegram Integration

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| grammY | 1.39.3 | Telegram bot framework | Simple, type-safe Telegram Bot API. Node >=12.20.0. Used by OpenClaw. |
| OpenClaw gateway | latest | Message routing | Already built for multi-channel agent communication. Has Telegram provider built-in. Bundling entire gateway is overkill - extract Telegram routing logic. |

**What to extract from OpenClaw:**
- `src/telegram/` - Telegram provider implementation
- `src/gateway/` - Message routing abstractions
- `src/routing/` - Routing logic
- grammY setup patterns (bot initialization, message handling)

**What NOT to use:**
- Full OpenClaw daemon (too heavy, includes WhatsApp/Discord/Slack)
- Web UI (we're building our own)
- Plugin system (out of scope for v1)

### UI Framework

| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React | 19.x | UI framework | Industry standard for Electron apps. Monaco editor has React wrapper available. |
| Vite | 7.x | Build tool | Fast HMR, ESM-native, electron-vite integration exists. |
| TailwindCSS | 4.x | Styling | Utility-first CSS. Dark mode built-in. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @sinclair/typebox | 0.34.48 | Runtime type validation | Tool schemas, config validation. Used by Pi and OpenClaw. |
| zod | 4.x | Schema validation | User preferences, API responses. More ergonomic than TypeBox for some cases. |
| chalk | 5.x | Terminal colors | Logging output, debug info. Already in Pi stack. |
| yaml | 2.8.2 | Config parsing | GSD roadmap files, agent config. |
| marked | 15.0.12 | Markdown parsing | Render markdown in chat. Already in Pi stack. |
| diff | 8.0.2 | Diff generation | Show agent changes before apply. Already in Pi stack. |
| proper-lockfile | 4.1.2 | File locking | Multi-agent safety. Already in Pi stack. |

### Development Tools

| Tool | Purpose |
|------|---------|
| @electron/rebuild | Rebuild native modules for Electron ABI |
| electron-builder | Package and distribute Electron apps |
| vitest | Testing (used by Pi mono) |
| oxlint + oxfmt | Linting and formatting (used by OpenClaw) |

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Framework | Electron | Tauri | Pi ecosystem is Node/TypeScript. Tauri requires Rust for backend. More integration work. |
| Editor | Monaco | CodeMirror 6 | Monaco is VS Code's editor - better LSP support, TypeScript integration. |
| Vector DB | LanceDB | Qdrant | LanceDB is embedded (no server). Lighter weight. Native Node bindings. |
| Graph DB | Kuzu | Neo4j | Kuzu is embedded. Neo4j requires server. Kuzu designed for in-process queries. |
| SQLite | better-sqlite3 | node-sqlite3 | better-sqlite3 is synchronous (simpler), faster, better maintained. |
| Telegram | grammY | node-telegram-bot-api | grammY is type-safe, modern, actively maintained. Used by OpenClaw. |
| UI Framework | React | Vue/Svelte | React has larger Electron ecosystem. Monaco React wrapper exists. |
| Build Tool | Vite | Webpack | Vite is faster, ESM-native. electron-vite simplifies Electron + Vite setup. |

## Installation

```bash
# Core
npm install electron@latest
npm install react@19 react-dom@19
npm install monaco-editor@latest

# Pi packages (from npm)
npm install @mariozechner/pi-ai@0.50.7
npm install @mariozechner/pi-agent-core@0.50.7
npm install @mariozechner/pi-coding-agent@0.50.7
npm install @mariozechner/pi-tui@0.50.7

# Memory system (native modules)
npm install @lancedb/lancedb@latest
npm install kuzu@latest
npm install better-sqlite3@latest

# Telegram
npm install grammy@latest

# Supporting libraries
npm install @sinclair/typebox@latest
npm install zod@latest
npm install chalk@5
npm install yaml@latest
npm install marked@latest
npm install diff@latest
npm install proper-lockfile@latest

# UI
npm install vite@latest
npm install tailwindcss@latest

# Dev dependencies
npm install -D @electron/rebuild
npm install -D electron-builder
npm install -D typescript@5.9
npm install -D vitest
npm install -D oxlint oxfmt
```

### Post-install (rebuild native modules for Electron)

```bash
# After installing native modules, rebuild for Electron's ABI
npx @electron/rebuild

# Verify native modules load
node -e "require('better-sqlite3'); require('kuzu'); require('@lancedb/lancedb');"
```

## Native Module Bundling Details

**Why native modules need rebuilding:**
- Electron uses Chromium's BoringSSL (not OpenSSL)
- Different Node ABI than system Node
- Native modules compiled for Node won't work in Electron without rebuild

**How @electron/rebuild works:**
1. Detects Electron version
2. Downloads Electron headers
3. Recompiles all native modules in node_modules using node-gyp
4. Uses Electron's Node ABI target

**electron-builder packaging:**
- Automatically includes rebuilt .node files
- Platform-specific builds (macOS: .app, Windows: .exe, Linux: AppImage/deb/rpm)
- Codesigning on macOS (requires developer certificate)
- Auto-updater support (out of scope for v1)

## Version Compatibility Matrix

| Component | Node Version | Electron Compat | Notes |
|-----------|--------------|-----------------|-------|
| Pi packages | >=20.0.0 | Yes | ESM, no native deps |
| LanceDB | >=18 | Yes | napi-rs stable ABI |
| Kuzu | Any | Yes | Rebuilds via node-addon-api |
| better-sqlite3 | 20-25 | Yes | Prebuilds + rebuild fallback |
| grammY | >=12.20.0 | Yes | Pure JS, no native deps |

## What NOT to Use

**Do NOT use:**
- `@electron/remote` - deprecated, security risk
- `nodeIntegration: true` - security risk, use context isolation
- Global variables between main/renderer - use IPC
- Synchronous IPC from renderer - blocks UI thread
- `child_process.exec` for user input - shell injection risk
- Hard-coded file paths - use `app.getPath()` for platform paths

**Security best practices:**
- Context isolation enabled (default in modern Electron)
- `nodeIntegration: false` in renderer
- Use preload scripts for safe Node access
- IPC via `ipcMain`/`ipcRenderer`
- Validate all IPC messages
- CSP headers in renderer

## Project Structure Recommendation

```
gsd-ide/
├── src/
│   ├── main/              # Electron main process
│   │   ├── index.ts       # App entry
│   │   ├── window.ts      # Window management
│   │   └── ipc/           # IPC handlers
│   ├── renderer/          # Electron renderer process
│   │   ├── index.tsx      # React entry
│   │   ├── components/    # UI components
│   │   └── hooks/         # React hooks
│   ├── preload/           # Preload scripts
│   │   └── index.ts       # Safe Node API exposure
│   ├── agent/             # Pi agent integration
│   │   ├── instance.ts    # Agent lifecycle
│   │   ├── tools/         # Custom tools
│   │   └── hooks/         # Memory injection hooks
│   ├── memory/            # Infinite memory system
│   │   ├── vector.ts      # LanceDB wrapper
│   │   ├── graph.ts       # Kuzu wrapper
│   │   ├── kv.ts          # SQLite wrapper
│   │   └── layers/        # Layer 0, 1, 2 logic
│   ├── telegram/          # Telegram integration
│   │   ├── bot.ts         # grammY bot setup
│   │   └── routing.ts     # Message routing
│   └── gsd/               # GSD integration
│       ├── registry.ts    # Project scanner
│       ├── phases.ts      # Phase execution
│       └── dashboard.ts   # Dashboard state
├── electron-builder.yml   # Packaging config
├── vite.config.ts         # Build config
└── package.json
```

## Sources

- **Electron**: Source repo at `source-repos/electron/`
  - `/docs/tutorial/using-native-node-modules.md` - Native module integration
  - `package.json` - TypeScript 5.8.3, Node 24.9.0 types
- **Pi mono**: Source repo at `source-repos/pi-mono/`
  - `/package.json` - Workspace structure, Node >=20.0.0
  - `/packages/ai/package.json` - Pi AI package 0.50.7
  - `/packages/agent/package.json` - Agent core 0.50.7
  - `/packages/coding-agent/package.json` - Coding agent 0.50.7
  - `/packages/tui/package.json` - TUI library 0.50.7
- **Monaco Editor**: Source repo at `source-repos/monaco-editor/`
  - `package.json` - Version 0.55.1, ESM + UMD builds
- **LanceDB**: Source repo at `source-repos/lancedb/nodejs/`
  - `package.json` - Version 0.24.1, napi-rs bindings, Node >=18
- **Kuzu**: Source repo at `source-repos/kuzu/tools/nodejs_api/`
  - `package.json` - Version 0.0.1, cmake-js native addon
- **better-sqlite3**: Source repo at `source-repos/better-sqlite3/`
  - `package.json` - Version 12.6.2, Node 20-25
- **grammY**: Source repo at `source-repos/grammY/`
  - `package.json` - Version 1.39.3, Node >=12.20.0
- **OpenClaw**: Source repo at `source-repos/openclaw/`
  - `package.json` - Node >=22.12.0, Pi packages 0.50.7, grammY 1.39.3
  - Telegram integration patterns in `src/telegram/`
- **Infinite Memory Spec**: `/Users/lexchristopherson/Developer/claude-code-resources/gsd-tui/artifacts/research/2026-01-31-infinite-memory-system-spec.md`
  - Three-layer architecture
  - LanceDB + Kuzu + SQLite storage strategy
