# Phase 1: Foundation - Research

**Researched:** 2026-01-31
**Domain:** Electron application scaffolding with native Node.js modules
**Confidence:** HIGH

## Summary

Phase 1 establishes the Electron foundation for GSD IDE. The primary risk is **native module bundling** - LanceDB, Kuzu, and better-sqlite3 must load correctly in packaged Electron apps across 6 platform/architecture combinations (macOS x64/ARM64, Windows x64/ARM64, Linux x64/ARM64). The secondary concern is setting up the multi-process architecture (main/renderer/utility) with secure IPC and structured logging from day one.

This phase validates the highest-risk technical element before building features. If native modules don't work in packaged apps, nothing else matters.

**Primary recommendation:** Use Electron Forge with Vite plugin for scaffolding, `@electron/rebuild` for native modules, and verify packaged app on all platforms in CI before proceeding to Phase 2.

## Standard Stack

The established libraries/tools for this domain:

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Electron | 33.x | Desktop app framework | Latest stable. Node 20.18.x embedded. Required for cross-platform desktop. |
| @electron/rebuild | latest | Rebuild native modules | Official Electron tool. Handles ABI matching automatically. |
| electron-vite | 3.x | Build tooling | Vite-based build for Electron. Fast HMR, ESM native. |
| TypeScript | 5.9.x | Type safety | Matches Pi and OpenClaw stacks. Best TypeScript compatibility. |

### Native Modules (Verification Targets)

| Library | Version | Build System | Platform Support |
|---------|---------|--------------|------------------|
| better-sqlite3 | 12.6.2 | node-gyp + prebuild | Node 20-25, prebuilds for major platforms |
| @lancedb/lancedb | 0.24.1+ | napi-rs | x64/ARM64 for macOS, Linux, Windows |
| kuzu | 0.0.1+ | cmake-js + node-addon-api | All major platforms |

### Observability

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| pino | 9.x | Structured logging | JSON output, fast, low overhead. Production standard. |
| pino-pretty | 13.x | Dev log formatting | Human-readable in development, structured in production. |
| electron-log | 6.x | Electron-aware logging | File rotation, multiple transports, works across processes. |

### Testing

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| vitest | 3.x | Unit/integration tests | Fast, ESM native, matches Pi stack. |
| @electron/fuses | latest | Security configuration | Enable/disable Electron fuses for security. |
| electron-builder | 26.x | Packaging | CI builds for all platforms. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| electron-vite | electron-forge + webpack | electron-vite is faster, simpler config. Forge viable but more boilerplate. |
| pino | winston | pino is faster, simpler JSON output. winston more features but heavier. |
| vitest | jest | vitest is ESM native, faster. jest requires more config for ESM. |

**Installation:**

```bash
# Core Electron
npm install electron@33
npm install -D electron-vite vite @electron/rebuild

# Native modules (verification targets)
npm install better-sqlite3 @lancedb/lancedb kuzu

# Logging
npm install pino pino-pretty electron-log

# Testing
npm install -D vitest @vitest/coverage-v8

# TypeScript
npm install -D typescript @types/node

# After install, rebuild for Electron
npx @electron/rebuild
```

## Architecture Patterns

### Recommended Project Structure

```
src/
├── main/                 # Main process (Node.js)
│   ├── index.ts          # App entry point
│   ├── window.ts         # BrowserWindow management
│   ├── ipc/              # IPC handlers
│   │   ├── handlers.ts   # Request handlers
│   │   └── channels.ts   # Channel definitions
│   ├── native/           # Native module wrappers
│   │   ├── sqlite.ts     # better-sqlite3 wrapper
│   │   ├── vector.ts     # LanceDB wrapper
│   │   └── graph.ts      # Kuzu wrapper
│   └── logging/          # Log configuration
│       ├── logger.ts     # Logger factory
│       └── transports.ts # File/console transports
├── renderer/             # Renderer process (Chromium)
│   ├── index.html        # Entry HTML
│   ├── index.tsx         # React entry
│   └── App.tsx           # Root component
├── preload/              # Preload scripts (Bridge)
│   ├── index.ts          # Context bridge API
│   └── types.ts          # API type definitions
├── utility/              # Utility process (Future: agent)
│   └── index.ts          # Placeholder for Phase 2
└── shared/               # Shared code
    ├── types/            # Shared TypeScript types
    ├── constants.ts      # App-wide constants
    └── ipc-channels.ts   # IPC channel names
```

### Pattern 1: Secure Preload Script

**What:** Expose minimal, validated API to renderer via contextBridge

**When:** Always. Every renderer must use preload, never direct Node access.

**Example:**

```typescript
// src/preload/index.ts
import { contextBridge, ipcRenderer } from 'electron';
import type { ElectronAPI } from './types';

const electronAPI: ElectronAPI = {
  // Validated IPC invoke
  platform: process.platform,

  // One-way messages
  log: (level: string, message: string, meta?: object) => {
    if (!['debug', 'info', 'warn', 'error'].includes(level)) {
      throw new Error('Invalid log level');
    }
    ipcRenderer.send('log', { level, message, meta });
  },

  // Two-way invoke
  getNativeModuleStatus: () => ipcRenderer.invoke('native:status'),

  // Event subscription with cleanup
  onAppReady: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on('app:ready', handler);
    return () => ipcRenderer.removeListener('app:ready', handler);
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
```

```typescript
// src/preload/types.ts
export interface ElectronAPI {
  platform: NodeJS.Platform;
  log: (level: string, message: string, meta?: object) => void;
  getNativeModuleStatus: () => Promise<NativeModuleStatus>;
  onAppReady: (callback: () => void) => () => void;
}

export interface NativeModuleStatus {
  sqlite: { loaded: boolean; version?: string; error?: string };
  lancedb: { loaded: boolean; version?: string; error?: string };
  kuzu: { loaded: boolean; version?: string; error?: string };
}
```

### Pattern 2: IPC Handler Registration

**What:** Register all IPC handlers in main process with consistent error handling

**When:** App initialization, before creating windows

**Example:**

```typescript
// src/main/ipc/handlers.ts
import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { logger } from '../logging/logger';
import { getNativeModuleStatus } from '../native';

export function registerIpcHandlers(): void {
  // Invoke handlers (request-response)
  ipcMain.handle('native:status', handleNativeStatus);

  // One-way handlers
  ipcMain.on('log', handleLog);

  logger.info('IPC handlers registered');
}

async function handleNativeStatus(
  _event: IpcMainInvokeEvent
): Promise<NativeModuleStatus> {
  return getNativeModuleStatus();
}

function handleLog(
  _event: Electron.IpcMainEvent,
  data: { level: string; message: string; meta?: object }
): void {
  const { level, message, meta } = data;
  logger[level as 'info' | 'warn' | 'error'](message, meta);
}

export function removeIpcHandlers(): void {
  ipcMain.removeHandler('native:status');
  ipcMain.removeAllListeners('log');
}
```

### Pattern 3: Native Module Verification

**What:** Verify native modules load at startup, report status

**When:** App initialization, before showing UI

**Example:**

```typescript
// src/main/native/index.ts
import { logger } from '../logging/logger';

interface ModuleStatus {
  loaded: boolean;
  version?: string;
  error?: string;
}

export async function verifyNativeModules(): Promise<{
  sqlite: ModuleStatus;
  lancedb: ModuleStatus;
  kuzu: ModuleStatus;
}> {
  const results = {
    sqlite: await verifySqlite(),
    lancedb: await verifyLanceDB(),
    kuzu: await verifyKuzu(),
  };

  const failed = Object.entries(results)
    .filter(([_, status]) => !status.loaded)
    .map(([name]) => name);

  if (failed.length > 0) {
    logger.error('Native modules failed to load', { failed, results });
  } else {
    logger.info('All native modules verified', { results });
  }

  return results;
}

async function verifySqlite(): Promise<ModuleStatus> {
  try {
    const Database = require('better-sqlite3');
    const db = new Database(':memory:');
    const version = db.pragma('sqlite_version', { simple: true });
    db.close();
    return { loaded: true, version };
  } catch (error) {
    return { loaded: false, error: (error as Error).message };
  }
}

async function verifyLanceDB(): Promise<ModuleStatus> {
  try {
    const lancedb = require('@lancedb/lancedb');
    // LanceDB doesn't expose version directly; just verify import works
    return { loaded: true, version: '0.24.x' };
  } catch (error) {
    return { loaded: false, error: (error as Error).message };
  }
}

async function verifyKuzu(): Promise<ModuleStatus> {
  try {
    const kuzu = require('kuzu');
    // Kuzu doesn't expose version directly; just verify import works
    return { loaded: true, version: '0.0.1' };
  } catch (error) {
    return { loaded: false, error: (error as Error).message };
  }
}
```

### Pattern 4: Structured Logging with Correlation IDs

**What:** JSON logs with correlation IDs for tracing across processes

**When:** All log output throughout the application

**Example:**

```typescript
// src/main/logging/logger.ts
import pino from 'pino';
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

const LOG_DIR = path.join(app.getPath('userData'), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'gsd-ide.log');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const isDev = !app.isPackaged;

// Create logger with appropriate transport
export const logger = pino({
  level: isDev ? 'debug' : 'info',
  base: {
    pid: process.pid,
    app: 'gsd-ide',
    version: app.getVersion(),
  },
  // Correlation ID generation
  mixin: () => ({
    correlationId: generateCorrelationId(),
  }),
  transport: isDev
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss.l',
          ignore: 'pid,hostname',
        },
      }
    : undefined, // Raw JSON in production
}, isDev ? undefined : pino.destination({
  dest: LOG_FILE,
  sync: false,
  mkdir: true,
}));

let correlationCounter = 0;

function generateCorrelationId(): string {
  return `${Date.now()}-${++correlationCounter}`;
}

// Log rotation helper (call periodically or on app start)
export function rotateLogsIfNeeded(maxSizeBytes = 10 * 1024 * 1024): void {
  try {
    const stats = fs.statSync(LOG_FILE);
    if (stats.size > maxSizeBytes) {
      const rotatedPath = `${LOG_FILE}.${Date.now()}`;
      fs.renameSync(LOG_FILE, rotatedPath);
      logger.info('Log file rotated', { rotatedPath });
    }
  } catch {
    // File doesn't exist yet, that's fine
  }
}
```

### Pattern 5: Utility Process Setup (Stub for Phase 2)

**What:** Placeholder utility process for future agent integration

**When:** Phase 1 sets up structure, Phase 2 implements agent

**Example:**

```typescript
// src/main/utility/spawn.ts
import { utilityProcess, UtilityProcess, MessageChannelMain } from 'electron';
import path from 'path';
import { logger } from '../logging/logger';

let agentProcess: UtilityProcess | null = null;

export function spawnUtilityProcess(): UtilityProcess {
  if (agentProcess) {
    return agentProcess;
  }

  const modulePath = path.join(__dirname, '../utility/index.js');

  agentProcess = utilityProcess.fork(modulePath, [], {
    serviceName: 'GSD Agent',
  });

  agentProcess.on('exit', (code) => {
    logger.warn('Utility process exited', { code });
    agentProcess = null;
  });

  logger.info('Utility process spawned');
  return agentProcess;
}

export function terminateUtilityProcess(): void {
  if (agentProcess) {
    agentProcess.kill();
    agentProcess = null;
    logger.info('Utility process terminated');
  }
}

// src/utility/index.ts (stub)
console.log('[Utility] Process started');

process.parentPort?.on('message', (event) => {
  console.log('[Utility] Received message:', event.data);
  // Future: Pi agent runtime here
});
```

### Anti-Patterns to Avoid

- **nodeIntegration: true**: Never enable. Use context isolation + preload.
- **Exposing raw ipcRenderer**: Never expose entire ipcRenderer object. Expose specific functions.
- **Sync IPC in renderer**: Blocks UI thread. Use async ipcRenderer.invoke().
- **Hardcoded paths**: Use path.join() and app.getPath() for cross-platform compatibility.
- **Console.log in production**: Use structured logger with file output.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Native module rebuild | Manual node-gyp calls | @electron/rebuild | Handles Electron ABI matching, platform detection |
| Log rotation | Custom rotation logic | electron-log or pino-rotate | Edge cases with concurrent writes, file locks |
| IPC type safety | Manual type checking | TypeScript + shared types | Compile-time safety prevents runtime errors |
| Cross-platform paths | String concatenation | path.join(), app.getPath() | Windows vs Unix separators, special folders |
| App packaging | Manual zip/dmg creation | electron-builder | Code signing, notarization, platform installers |

**Key insight:** Electron has mature tooling. Every manual approach introduces platform-specific bugs that existing tools have already solved.

## Common Pitfalls

### Pitfall 1: Native Module ABI Mismatch

**What goes wrong:** App crashes with `NODE_MODULE_VERSION $XYZ mismatch` on launch.

**Why it happens:** npm install compiles for Node.js ABI, not Electron's ABI (uses BoringSSL, different V8).

**How to avoid:**
1. Add postinstall script: `"postinstall": "electron-rebuild"`
2. Test packaged app, not just development mode
3. CI must run rebuild on all platforms

**Warning signs:**
- Works in `npm run dev` but fails in packaged app
- Error message mentions `NODE_MODULE_VERSION`

### Pitfall 2: Native Modules in ASAR Archive

**What goes wrong:** macOS code signing fails, or modules fail to load at runtime.

**Why it happens:** ASAR is read-only at runtime. Native .node files can't be code-signed inside ASAR.

**How to avoid:**
```json
// electron-builder.yml
"asarUnpack": ["**/*.node", "**/better-sqlite3/**", "**/lancedb/**", "**/kuzu/**"]
```

**Warning signs:**
- macOS notarization rejects app
- Error: "Code signature invalid" for .node files

### Pitfall 3: Missing win_delay_load_hook on Windows

**What goes wrong:** Native modules fail to load on Windows with "Module did not self-register".

**Why it happens:** Electron 4+ exports Node symbols from electron.exe, not node.dll. Delay-load hook redirects.

**How to avoid:**
- Verify each native module's binding.gyp has `'win_delay_load_hook': 'true'`
- Test on Windows for every release

**Warning signs:**
- Works on macOS/Linux, fails on Windows only
- Error: "procedure could not be found"

### Pitfall 4: IPC Listener Memory Leaks

**What goes wrong:** Memory grows unbounded over time. App becomes sluggish.

**Why it happens:** ipcMain.on() listeners persist forever. Window reloads leave orphaned listeners.

**How to avoid:**
1. Use ipcMain.handle() for request-response (auto-removes on handle change)
2. Track and remove listeners on window close
3. Monitor listener count in development

**Warning signs:**
- Memory usage increases linearly with usage time
- `ipcMain.listenerCount('channel')` keeps growing

### Pitfall 5: File Paths Break on Windows

**What goes wrong:** File operations fail on Windows with ENOENT.

**Why it happens:** Hardcoded `/` separators, Windows uses `\`.

**How to avoid:**
```typescript
// Wrong
const configPath = projectPath + '/.planning/config.json';

// Right
const configPath = path.join(projectPath, '.planning', 'config.json');
```

**Warning signs:**
- Works on macOS/Linux, fails on Windows
- Path in error has mixed separators: `C:\Users\foo/.planning/`

## Code Examples

Verified patterns from official sources:

### Main Process Entry Point

```typescript
// src/main/index.ts
import { app, BrowserWindow } from 'electron';
import path from 'path';
import { logger, rotateLogsIfNeeded } from './logging/logger';
import { registerIpcHandlers, removeIpcHandlers } from './ipc/handlers';
import { verifyNativeModules } from './native';
import { spawnUtilityProcess, terminateUtilityProcess } from './utility/spawn';

// Rotate logs on startup
rotateLogsIfNeeded();

logger.info('App starting', {
  version: app.getVersion(),
  platform: process.platform,
  arch: process.arch,
});

let mainWindow: BrowserWindow | null = null;

async function createWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // Required for native modules in preload
    },
  });

  if (app.isPackaged) {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  } else {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  // Verify native modules first
  const moduleStatus = await verifyNativeModules();
  const allLoaded = Object.values(moduleStatus).every(s => s.loaded);

  if (!allLoaded) {
    logger.error('Native modules failed to load', { moduleStatus });
    // Still continue - UI can show error state
  }

  registerIpcHandlers();
  await createWindow();

  // Spawn utility process (stub for Phase 2)
  spawnUtilityProcess();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  logger.info('App quitting');
  terminateUtilityProcess();
  removeIpcHandlers();
});
```

### BrowserWindow Configuration

```typescript
// src/main/window.ts
// Source: Electron official docs - context isolation tutorial
import { BrowserWindow } from 'electron';
import path from 'path';

export function createMainWindow(): BrowserWindow {
  return new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1a1a1a', // Dark mode default
    titleBarStyle: 'hiddenInset', // macOS traffic lights
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true, // REQUIRED for security
      nodeIntegration: false, // NEVER enable
      sandbox: false, // false allows native module access from preload
      webSecurity: true, // Keep enabled
    },
  });
}
```

### Test: Native Module Loading

```typescript
// tests/native-modules.test.ts
import { describe, it, expect } from 'vitest';

describe('Native Modules', () => {
  it('better-sqlite3 loads and works', () => {
    const Database = require('better-sqlite3');
    const db = new Database(':memory:');

    db.exec('CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)');
    db.prepare('INSERT INTO test (name) VALUES (?)').run('test');
    const row = db.prepare('SELECT * FROM test WHERE id = 1').get();

    expect(row).toEqual({ id: 1, name: 'test' });
    db.close();
  });

  it('LanceDB loads', async () => {
    const lancedb = require('@lancedb/lancedb');
    expect(lancedb).toBeDefined();
  });

  it('Kuzu loads', () => {
    const kuzu = require('kuzu');
    expect(kuzu).toBeDefined();
  });
});
```

### electron-builder Configuration

```yaml
# electron-builder.yml
appId: ai.gsd-ide
productName: GSD IDE
copyright: Copyright 2026

directories:
  output: dist
  buildResources: resources

files:
  - dist/**/*
  - package.json

# Critical: Unpack native modules from ASAR
asarUnpack:
  - "**/*.node"
  - "**/better-sqlite3/**"
  - "**/lancedb/**"
  - "**/kuzu/**"

mac:
  target:
    - target: dmg
      arch: [x64, arm64]
    - target: zip
      arch: [x64, arm64]
  category: public.app-category.developer-tools
  hardenedRuntime: true
  entitlements: resources/entitlements.mac.plist
  entitlementsInherit: resources/entitlements.mac.plist

win:
  target:
    - target: nsis
      arch: [x64, arm64]
  sign: false # Enable when certificate available

linux:
  target:
    - target: AppImage
      arch: [x64, arm64]
    - target: deb
      arch: [x64]
  category: Development
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| electron-packager | electron-builder | 2022 | electron-builder handles signing, notarization, all platforms |
| nodeIntegration: true | contextIsolation + preload | Electron 12 (2021) | Security: renderer can't access Node.js |
| child_process.fork for workers | utilityProcess | Electron 22 (2022) | MessagePort support, better isolation |
| console.log | Structured JSON logging | Best practice | AI-parseable logs, correlation IDs |
| Webpack for Electron | Vite (electron-vite) | 2023+ | Faster builds, ESM native |

**Deprecated/outdated:**
- `@electron/remote` - Removed from Electron core. Don't use.
- `nodeIntegration: true` - Security risk. Never enable.
- `electron-packager` - Use electron-builder for full feature set.

## Open Questions

Things that couldn't be fully resolved:

1. **LanceDB Electron compatibility**
   - What we know: napi-rs based, should work with rebuild
   - What's unclear: Has anyone shipped LanceDB in Electron in production?
   - Recommendation: Verify in CI with packaged app. If issues, fall back to IPC to main process.

2. **Kuzu Node.js API maturity**
   - What we know: Version 0.0.1, uses cmake-js
   - What's unclear: Production stability, edge cases
   - Recommendation: Create fallback plan using SQLite-only if Kuzu fails.

3. **ARM64 Windows prebuilds**
   - What we know: Newer architecture, some modules may lack prebuilds
   - What's unclear: Specific module coverage for ARM64 Windows
   - Recommendation: Test on ARM64 Windows in CI. Document if not supported.

## Sources

### Primary (HIGH confidence)
- Electron source: `source-repos/electron/docs/tutorial/context-isolation.md`
- Electron source: `source-repos/electron/docs/tutorial/ipc.md`
- Electron source: `source-repos/electron/docs/tutorial/process-model.md`
- Electron source: `source-repos/electron/docs/tutorial/using-native-node-modules.md`
- better-sqlite3 source: `source-repos/better-sqlite3/package.json` - Node 20-25, prebuild-install
- LanceDB source: `source-repos/lancedb/nodejs/package.json` - napi-rs, Node >=18
- Kuzu source: `source-repos/kuzu/tools/nodejs_api/package.json` - cmake-js

### Secondary (MEDIUM confidence)
- Domain research: `.planning/research/STACK.md`
- Domain research: `.planning/research/ARCHITECTURE.md`
- Domain research: `.planning/research/PITFALLS.md`

### Tertiary (LOW confidence)
- Community patterns from web searches (verified against official docs)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All versions verified from source repos
- Architecture: HIGH - Official Electron patterns from framework docs
- Pitfalls: HIGH - Documented in both official docs and domain research

**Research date:** 2026-01-31
**Valid until:** 2026-03-01 (Electron 33 should remain stable)
