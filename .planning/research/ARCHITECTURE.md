# Architecture Patterns

**Domain:** Chat-centric Electron IDE with embedded agent runtime
**Researched:** 2026-01-31

## System Overview

GSD IDE is a multi-process Electron application embedding the Pi coding agent, OpenClaw gateway, Monaco editor, and a 3-layer infinite memory system. The architecture balances native performance (Electron main process) with security (renderer sandboxing) while supporting parallel project execution.

```
┌─────────────────────────────────────────────────────────────────────┐
│                         ELECTRON ARCHITECTURE                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌───────────────────────────────────────────────────────────┐    │
│  │              MAIN PROCESS (Node.js)                       │    │
│  │  - App lifecycle, window management                        │    │
│  │  - IPC orchestration                                       │    │
│  │  - Memory DBs ownership (Layer 0, Layer 1)                │    │
│  │  - GSD registry + project scanner                         │    │
│  │  - OpenClaw gateway (WebSocket server)                    │    │
│  │  - Telegram bot integration                               │    │
│  └────────┬────────────────────────────────────────────┬─────┘    │
│           │                                            │           │
│           │ IPC (invoke/handle)                        │ MessagePort│
│           │                                            │           │
│  ┌────────▼────────────────────────┐      ┌───────────▼──────────┐│
│  │  RENDERER PROCESS(ES)           │      │  UTILITY PROCESS(ES) ││
│  │  - Chat UI (primary)            │      │  - Pi Agent Runtime  ││
│  │  - Monaco Editor integration    │      │  - Project-scoped    ││
│  │  - GSD Dashboard UI             │      │  - One per project   ││
│  │  - Project Memory DB (Layer 2)  │      │  - Tool execution    ││
│  │  - Context isolated             │      │  - LLM streaming     ││
│  └─────────────────────────────────┘      └──────────────────────┘│
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘

         ▲                                          │
         │                                          │
         └──────────────────────────────────────────┘
                   External: Telegram (grammY)
                   via OpenClaw Gateway
```

## Process Architecture

### Main Process Responsibilities

The main process is the application control plane.

**Core responsibilities:**
- **Window management**: Create/destroy BrowserWindows for each project
- **IPC hub**: Route messages between renderer and utility processes
- **Memory system Layer 0 & 1**: Global identity and knowledge databases
- **OpenClaw gateway**: WebSocket server for Telegram integration
- **GSD registry**: Scan filesystem for projects (`.planning/` folders)
- **Project lifecycle**: Spawn/terminate utility processes per project
- **State persistence**: Save/restore sessions, window positions

**Why main process owns Layer 0/1 memory:**
- Shared across all projects (single source of truth)
- LanceDB, Kuzu, SQLite embedded databases require Node.js
- Longer lifetime than any single project window

**Technology:**
- Node.js environment (full `require` access)
- Electron BrowserWindow API
- Embedded databases: LanceDB, Kuzu, better-sqlite3

### Renderer Process(es)

One renderer per project window. Sandboxed for security.

**Core responsibilities:**
- **Chat UI**: Primary interaction surface (conversation-first)
- **Monaco Editor**: Code editing with LSP integration
- **GSD Dashboard**: Visual roadmap, phase progress
- **Layer 2 Memory**: Project-specific memory (this codebase)
- **UI state**: Terminal output, file tabs, diffs

**Why renderer owns Layer 2 memory:**
- Project-scoped (dies when project window closes)
- UI queries memory for context display
- Tight coupling with conversation/file browsing

**Security model:**
- Context isolation enabled (`contextIsolation: true`)
- Preload scripts expose limited API via `contextBridge`
- No direct Node.js access in web content
- All privileged operations via IPC to main

**Technology:**
- Web standards (HTML/CSS/JavaScript)
- Monaco Editor (TypeScript/JavaScript/Python/etc.)
- LanceDB/Kuzu/SQLite for project memory

### Utility Process(es)

One utility process per active project. Runs Pi agent runtime.

**Core responsibilities:**
- **Pi agent runtime**: Tool calling, LLM streaming
- **GSD phase execution**: Autonomous work with checkpoints
- **Tool execution**: File operations, git, bash, etc.
- **Message queueing**: Handle multi-turn conversations

**Why utility process over main process:**
- **Isolation**: Agent crash doesn't kill entire app
- **Parallelism**: Multiple projects run simultaneously
- **Resource limits**: Can restart misbehaving agent
- **MessagePort communication**: Direct renderer ↔ agent channel

**Communication pattern:**
```
Renderer → Main (IPC invoke: "agent:message")
  → Main finds/spawns utility process
    → Main sends MessagePort to utility + renderer
      → Renderer ↔ Utility (direct MessagePort)
        ← Utility streams agent events back
```

**Technology:**
- Node.js environment (`utilityProcess.fork`)
- Pi agent runtime (`@mariozechner/pi-agent-core`)
- MessagePort for bidirectional streaming

## Agent Runtime Integration

### Embedding Pi Runtime

Pi is embedded as a library, not an external service.

**Integration pattern:**
```typescript
// In utility process (agent-worker.ts)
import { Agent } from '@mariozechner/pi-agent-core';

const agent = new Agent({
  systemPrompt: gsdSystemPrompt,
  model: getModel('anthropic', 'claude-sonnet-4'),
  tools: [bashTool, readTool, writeTool, grepTool, ...],
  thinkingLevel: 'medium',
});

agent.on('event', (event) => {
  // Stream to renderer via MessagePort
  port.postMessage({ type: 'agent-event', event });
});

process.parentPort.on('message', async (msg) => {
  if (msg.type === 'user-message') {
    await agent.prompt(msg.content);
  }
});
```

**State management:**
- Agent state lives in utility process memory
- Periodically serialized to disk (session recovery)
- On crash: Main spawns new utility, restores state

### Multi-Project Parallelism

Multiple projects run simultaneously with separate agents.

**Isolation strategy:**
```
Project A Window → Utility Process A → Pi Agent A (cwd: /path/to/project-a)
Project B Window → Utility Process B → Pi Agent B (cwd: /path/to/project-b)
Project C Window → Utility Process C → Pi Agent C (cwd: /path/to/project-c)
```

**Process spawning:**
```typescript
// main.ts
const projectAgents = new Map<ProjectId, UtilityProcess>();

function spawnAgentForProject(projectId: ProjectId, projectPath: string) {
  const child = utilityProcess.fork(
    path.join(__dirname, 'agent-worker.js'),
    [],
    {
      cwd: projectPath,
      env: { PROJECT_ID: projectId },
      serviceName: `GSD Agent: ${projectId}`,
    }
  );

  projectAgents.set(projectId, child);
  return child;
}
```

**Memory sharing:**
- Layer 0 (Identity): Shared, main process
- Layer 1 (Global Knowledge): Shared, main process
- Layer 2 (Project Memory): Isolated, renderer process

## Memory System Integration

### Three-Layer Architecture

Based on `/Users/lexchristopherson/Developer/claude-code-resources/gsd-tui/artifacts/research/2026-01-31-infinite-memory-system-spec.md`:

```
Layer 0: Identity (~/.agent/)
  - Owner: Main process
  - DBs: LanceDB (vector), Kuzu (graph), SQLite (kv)
  - Lifetime: Application lifetime
  - Access: All projects read, explicit write

Layer 1: Global Knowledge (~/.agent/knowledge/)
  - Owner: Main process
  - DBs: LanceDB, Kuzu, SQLite
  - Lifetime: Application lifetime
  - Access: All projects read/write (research, debugging patterns)

Layer 2: Project Memory ([project]/.agent/)
  - Owner: Renderer process (per-project)
  - DBs: LanceDB, Kuzu, SQLite
  - Lifetime: Project window lifetime
  - Access: Single project only
```

### Database Location Strategy

**Main process databases (Layer 0, 1):**
```
~/.agent/
  ├── identity.db (SQLite)
  ├── identity.lance/ (LanceDB)
  ├── identity.kuzu/ (Kuzu)
  └── knowledge/
      ├── global.db (SQLite)
      ├── global.lance/ (LanceDB)
      └── global.kuzu/ (Kuzu)
```

**Renderer process databases (Layer 2):**
```
[project-root]/.agent/
  ├── project.db (SQLite)
  ├── project.lance/ (LanceDB)
  └── project.kuzu/ (Kuzu)
```

### Memory Query Flow

**Agent needs memory context:**

1. **Utility process** (agent runtime) → **Main process** (IPC): "memory:query-layer-0-1"
2. **Main process** queries Layer 0 + Layer 1 DBs
3. **Main process** → **Utility process**: Memory results
4. **Utility process** → **Renderer** (MessagePort): "memory:query-layer-2"
5. **Renderer** queries Layer 2 DB
6. **Renderer** → **Utility process**: Project memory results
7. **Utility process** merges all memory → LLM context

**Why this flow:**
- Layer 0/1: Main owns, agent requests via IPC
- Layer 2: Renderer owns, agent requests via MessagePort
- Keeps DB ownership clear, avoids cross-process corruption

## Telegram/Gateway Integration

### OpenClaw Gateway as Embedded Service

OpenClaw gateway runs in main process for message routing.

**Architecture:**
```
Telegram (external)
   │
   │ grammY bot polling
   │
   ▼
┌──────────────────────┐
│  Main Process        │
│                      │
│  OpenClaw Gateway    │
│  - WebSocket server  │
│  - Message routing   │
│  - Session mgmt      │
└──────┬───────────────┘
       │
       │ IPC
       │
       ▼
┌──────────────────────┐
│  Renderer            │
│  - Show notification │
│  - Update UI         │
└──────────────────────┘
       │
       │ MessagePort
       │
       ▼
┌──────────────────────┐
│  Utility Process     │
│  - Pi Agent handles  │
│    Telegram message  │
└──────────────────────┘
```

**Message flow example:**

1. Telegram message arrives via grammY
2. Gateway (main) parses: project context, command
3. Gateway → Renderer: "telegram:message-received" (show notification)
4. Gateway → Utility (via MessagePort): Agent handles message
5. Agent → Renderer: Stream response UI updates
6. Agent → Gateway: Final response
7. Gateway → Telegram: Send reply

**Why main process:**
- Gateway is singleton (one bot identity)
- Long-lived server (survives window closes)
- Manages all project contexts centrally

### Single Bot, Multiple Projects

Users interact with one Telegram bot for all projects.

**Context switching pattern:**
```
User: "Switch to project gsd-ide"
  → Gateway finds project in registry
  → Gateway notifies old project utility: suspend
  → Gateway routes messages to new project utility
  → New project window focused

User: "What's the current phase?"
  → Gateway routes to active project utility
  → Agent queries GSD state
  → Agent replies via Gateway → Telegram
```

**Registry integration:**
- Main process scans for `.planning/` folders
- Maintains map: project name → project path → utility process
- Gateway uses registry for project resolution

## Data Flow Diagrams

### User Message Flow

```
User types in Chat UI (Renderer)
         │
         ▼
┌────────────────────┐
│ Renderer           │
│ UI state updated   │
└─────────┬──────────┘
          │ MessagePort
          ▼
┌────────────────────┐
│ Utility Process    │
│ Pi Agent receives  │
│ - Queries memory   │─────┐
│ - Calls LLM        │     │ IPC: memory:query
│ - Executes tools   │     │
└─────────┬──────────┘     │
          │                ▼
          │         ┌──────────────┐
          │         │ Main Process │
          │         │ Layer 0/1 DB │
          │         └──────┬───────┘
          │                │
          │ MessagePort    │ IPC response
          │ (streaming)    │
          ▼                ▼
┌────────────────────┐
│ Renderer           │
│ - Update chat UI   │
│ - Show tool events │
│ - Display code     │
└─────────┬──────────┘
          │ IPC
          ▼
┌────────────────────┐
│ Renderer           │
│ Layer 2 DB write   │
│ (conversation log) │
└────────────────────┘
```

### Telegram Message Flow

```
Telegram message arrives
         │
         ▼
┌────────────────────┐
│ Main Process       │
│ OpenClaw Gateway   │
│ - Parse context    │
│ - Find project     │
└─────────┬──────────┘
          │
          ├─────────────────────┐
          │                     │
          │ IPC                 │ MessagePort
          ▼                     ▼
┌────────────────────┐   ┌────────────────────┐
│ Renderer           │   │ Utility Process    │
│ - Show badge       │   │ Pi Agent processes │
│ - Play sound       │   │ - Execute response │
└────────────────────┘   └─────────┬──────────┘
                                   │
                                   │ MessagePort
                                   ▼
                         ┌────────────────────┐
                         │ Main Process       │
                         │ Gateway sends to   │
                         │ Telegram           │
                         └────────────────────┘
```

### GSD Phase Execution Flow

```
User clicks "Execute Phase 3"
         │
         ▼
┌────────────────────┐
│ Renderer           │
│ UI state: running  │
└─────────┬──────────┘
          │ MessagePort
          ▼
┌────────────────────┐
│ Utility Process    │
│ Agent executes     │
│ - Read phase brief │──┐
│ - Run tasks        │  │
│ - Hit checkpoint   │  │ Tool execution
│ - Pause for input  │◄─┘ (bash, file ops)
└─────────┬──────────┘
          │
          │ MessagePort (checkpoint event)
          ▼
┌────────────────────┐
│ Renderer           │
│ - Show checkpoint  │
│ - Wait for input   │
└─────────┬──────────┘
          │
          │ IPC (optional)
          ▼
┌────────────────────┐
│ Main Process       │
│ Gateway → Telegram │
│ "Phase needs input"│
└────────────────────┘
```

## Project Structure Recommendation

```
gsd-ide/
├── src/
│   ├── main/
│   │   ├── index.ts                 # Main process entry
│   │   ├── window-manager.ts        # BrowserWindow lifecycle
│   │   ├── ipc-handlers.ts          # IPC request handlers
│   │   ├── memory/
│   │   │   ├── layer0.ts            # Identity DB
│   │   │   └── layer1.ts            # Global knowledge DB
│   │   ├── gateway/
│   │   │   ├── openclaw-server.ts   # Embedded gateway
│   │   │   └── telegram-bot.ts      # grammY integration
│   │   ├── registry/
│   │   │   ├── scanner.ts           # Filesystem project discovery
│   │   │   └── project-index.ts     # Project metadata cache
│   │   └── agent-pool.ts            # Utility process management
│   │
│   ├── renderer/
│   │   ├── index.html               # Entry HTML
│   │   ├── index.tsx                # React app root
│   │   ├── chat/                    # Chat UI components
│   │   ├── editor/                  # Monaco integration
│   │   ├── dashboard/               # GSD dashboard
│   │   ├── memory/
│   │   │   └── layer2.ts            # Project memory DB
│   │   └── ipc.ts                   # IPC client wrapper
│   │
│   ├── preload/
│   │   └── index.ts                 # contextBridge API
│   │
│   ├── agent-worker/
│   │   ├── index.ts                 # Utility process entry
│   │   ├── pi-runtime.ts            # Pi agent initialization
│   │   ├── tools/                   # Tool implementations
│   │   └── gsd-orchestrator.ts      # GSD phase execution
│   │
│   └── shared/
│       ├── types/                   # Shared TypeScript types
│       └── constants.ts             # App-wide constants
│
├── resources/                       # App icons, etc.
├── package.json
└── electron.vite.config.ts          # Build configuration
```

## IPC Pattern Between Processes

### Main ↔ Renderer (ipcMain/ipcRenderer)

**Pattern: invoke/handle for request-response**

```typescript
// Renderer (via preload)
const result = await window.electronAPI.queryMemory(query);

// Preload
contextBridge.exposeInMainWorld('electronAPI', {
  queryMemory: (query: string) => ipcRenderer.invoke('memory:query', query)
});

// Main
ipcMain.handle('memory:query', async (event, query: string) => {
  const results = await memoryLayer0.search(query);
  return results;
});
```

**Pattern: send for fire-and-forget**

```typescript
// Renderer
window.electronAPI.telemetry({ event: 'phase-complete' });

// Preload
contextBridge.exposeInMainWorld('electronAPI', {
  telemetry: (data) => ipcRenderer.send('telemetry', data)
});

// Main
ipcMain.on('telemetry', (event, data) => {
  logger.info('Telemetry', data);
});
```

### Main ↔ Utility (MessagePort)

**Pattern: postMessage for bidirectional streaming**

```typescript
// Main process spawns utility
const { port1, port2 } = new MessageChannelMain();
const child = utilityProcess.fork('./agent-worker.js');
child.postMessage({ type: 'init', projectPath }, [port1]);

// Store port2 for sending messages to utility
agentPorts.set(projectId, port2);

port2.on('message', (msg) => {
  // Forward agent events to renderer
  rendererWindow.webContents.send('agent:event', msg);
});

// Utility process
process.parentPort.on('message', (msg) => {
  if (msg.type === 'init') {
    const [port] = msg.ports;

    agent.on('event', (event) => {
      port.postMessage({ type: 'agent-event', event });
    });
  }
});
```

### Renderer ↔ Utility (via Main)

Renderer doesn't directly access utility process. Main routes messages.

```typescript
// Renderer sends to agent
window.electronAPI.sendToAgent(projectId, { type: 'user-message', content });

// Main routes
ipcMain.on('agent:send', (event, projectId, msg) => {
  const port = agentPorts.get(projectId);
  port.postMessage(msg);
});

// Utility sends back
port.postMessage({ type: 'agent-response', ... });

// Main forwards to renderer
port.on('message', (msg) => {
  rendererWindow.webContents.send('agent:event', msg);
});
```

## Patterns to Follow

### Pattern 1: Preload Script Security

**What:** Minimize API surface exposed to renderer

**When:** Every preload script

**Example:**
```typescript
// preload/index.ts
import { contextBridge, ipcRenderer } from 'electron';

// BAD: Exposing entire ipcRenderer
contextBridge.exposeInMainWorld('electronAPI', { ipcRenderer });

// GOOD: Expose only specific, validated functions
contextBridge.exposeInMainWorld('electronAPI', {
  queryMemory: (query: string) => {
    if (typeof query !== 'string') throw new Error('Invalid query');
    return ipcRenderer.invoke('memory:query', query);
  },

  onAgentEvent: (callback: (event: AgentEvent) => void) => {
    ipcRenderer.on('agent:event', (_, event) => callback(event));
  }
});
```

### Pattern 2: Utility Process Lifecycle

**What:** Spawn on-demand, clean shutdown, restart on crash

**When:** Managing project agents

**Example:**
```typescript
class AgentPool {
  private agents = new Map<ProjectId, UtilityProcess>();

  spawn(projectId: ProjectId, projectPath: string): UtilityProcess {
    if (this.agents.has(projectId)) {
      return this.agents.get(projectId)!;
    }

    const child = utilityProcess.fork('./agent-worker.js', [], {
      cwd: projectPath,
      serviceName: `Agent: ${projectId}`
    });

    child.on('exit', (code) => {
      logger.warn(`Agent ${projectId} exited with code ${code}`);
      this.agents.delete(projectId);

      // Auto-restart if unexpected
      if (code !== 0) {
        setTimeout(() => this.spawn(projectId, projectPath), 1000);
      }
    });

    this.agents.set(projectId, child);
    return child;
  }

  terminate(projectId: ProjectId) {
    const child = this.agents.get(projectId);
    if (child) {
      child.kill();
      this.agents.delete(projectId);
    }
  }
}
```

### Pattern 3: Memory Query Caching

**What:** Cache frequent memory queries to avoid DB thrashing

**When:** High-frequency memory access (Layer 0/1)

**Example:**
```typescript
class MemoryCache {
  private cache = new Map<string, { result: any, expiry: number }>();
  private TTL = 60_000; // 1 minute

  async query(key: string, queryFn: () => Promise<any>): Promise<any> {
    const cached = this.cache.get(key);
    if (cached && Date.now() < cached.expiry) {
      return cached.result;
    }

    const result = await queryFn();
    this.cache.set(key, { result, expiry: Date.now() + this.TTL });
    return result;
  }

  invalidate(key: string) {
    this.cache.delete(key);
  }
}

// Usage in main process
const memoryCache = new MemoryCache();

ipcMain.handle('memory:query', async (event, query) => {
  return memoryCache.query(query, async () => {
    return await layer0DB.search(query);
  });
});
```

### Pattern 4: Graceful Shutdown

**What:** Save all state before app quit

**When:** App lifecycle management

**Example:**
```typescript
// main/index.ts
import { app } from 'electron';

app.on('before-quit', async (event) => {
  event.preventDefault();

  // Save all agent states
  for (const [projectId, agent] of agentPool.agents) {
    await saveAgentState(projectId, agent);
  }

  // Close all databases
  await layer0DB.close();
  await layer1DB.close();

  // Terminate gateway
  await gateway.stop();

  // Now actually quit
  app.exit(0);
});
```

### Pattern 5: Monaco Editor Integration

**What:** Load Monaco in renderer with LSP support

**When:** Code editing surface

**Example:**
```typescript
// renderer/editor/monaco.tsx
import * as monaco from 'monaco-editor';
import { MonacoLanguageClient } from 'monaco-languageclient';

function initMonaco(container: HTMLElement) {
  const editor = monaco.editor.create(container, {
    value: '',
    language: 'typescript',
    theme: 'vs-dark',
  });

  // Connect LSP via IPC to main process
  const languageClient = new MonacoLanguageClient({
    name: 'TypeScript Language Client',
    clientOptions: {
      documentSelector: [{ scheme: 'file', language: 'typescript' }]
    },
    connectionProvider: {
      get: async () => {
        // IPC to main → utility process running LSP server
        const connection = await window.electronAPI.connectLSP('typescript');
        return connection;
      }
    }
  });

  return { editor, languageClient };
}
```

## Anti-Patterns to Avoid

### Anti-Pattern 1: Node.js in Renderer

**What goes wrong:** Enabling `nodeIntegration` in renderer

**Why bad:** Security vulnerability (web content can execute arbitrary code)

**Instead:** Always use `contextBridge` in preload scripts

```typescript
// BAD
new BrowserWindow({
  webPreferences: {
    nodeIntegration: true,  // NEVER DO THIS
    contextIsolation: false
  }
});

// GOOD
new BrowserWindow({
  webPreferences: {
    contextIsolation: true,
    preload: path.join(__dirname, 'preload.js')
  }
});
```

### Anti-Pattern 2: Blocking Main Process

**What goes wrong:** Heavy computation in main process

**Why bad:** Freezes entire app (all windows, all agents)

**Instead:** Offload to utility process

```typescript
// BAD
ipcMain.handle('heavy-task', async () => {
  // This blocks the main process
  const result = await heavyComputation();
  return result;
});

// GOOD
ipcMain.handle('heavy-task', async () => {
  const worker = utilityProcess.fork('./heavy-worker.js');
  return new Promise((resolve) => {
    worker.on('message', (result) => {
      resolve(result);
      worker.kill();
    });
    worker.postMessage({ task: 'compute' });
  });
});
```

### Anti-Pattern 3: Shared State Across Processes

**What goes wrong:** Assuming variables are shared

**Why bad:** Each process has separate memory

**Instead:** Explicit IPC for all cross-process communication

```typescript
// BAD (won't work)
let sharedState = {};  // This is NOT shared

// GOOD
// Main process
const state = new Map();
ipcMain.handle('state:get', (event, key) => state.get(key));
ipcMain.handle('state:set', (event, key, value) => state.set(key, value));

// Renderer
const value = await window.electronAPI.getState(key);
await window.electronAPI.setState(key, newValue);
```

### Anti-Pattern 4: Polling for Updates

**What goes wrong:** Renderer polls main for state changes

**Why bad:** Wastes CPU, increases latency

**Instead:** Event-driven updates via IPC

```typescript
// BAD
setInterval(async () => {
  const state = await window.electronAPI.getState();
  updateUI(state);
}, 100);

// GOOD
// Main sends updates when state changes
state.on('change', (newState) => {
  mainWindow.webContents.send('state:update', newState);
});

// Renderer listens
window.electronAPI.onStateUpdate((newState) => {
  updateUI(newState);
});
```

### Anti-Pattern 5: Multiple Database Connections

**What goes wrong:** Opening same DB in multiple processes

**Why bad:** Corruption risk with SQLite/LanceDB/Kuzu

**Instead:** Single owner per database

```typescript
// BAD
// Main process opens project DB
const projectDB = new LanceDB('/project/.agent/project.lance');

// Renderer also opens same DB
const projectDB = new LanceDB('/project/.agent/project.lance');  // CORRUPT!

// GOOD
// Renderer owns project DB, main queries via IPC
ipcMain.handle('project-memory:query', async (event, projectId, query) => {
  // Forward to renderer that owns this project
  const result = await askRendererForProjectMemory(projectId, query);
  return result;
});
```

## Scalability Considerations

| Concern | At 1 project | At 5 projects | At 20 projects |
|---------|--------------|---------------|----------------|
| **Memory usage** | ~500MB (Electron + 1 agent) | ~800MB (shared main + 5 agents) | ~1.5GB (watch for leaks) |
| **Utility processes** | Spawn on-demand | Keep active projects alive | Kill inactive after 30min |
| **Database connections** | Direct access | Connection pooling | Lazy load, close unused |
| **IPC overhead** | Negligible | Monitor event frequency | Batch messages, debounce |
| **Telegram polling** | Single bot, all projects | Same | Same |

**Optimization strategies:**

- **Lazy spawn**: Don't spawn agent until project window opened
- **Idle timeout**: Kill agent utility after 30min inactivity
- **Message batching**: Group IPC messages when high frequency
- **Memory monitoring**: Track per-project memory, warn if excessive
- **DB connection pooling**: Reuse connections, close when idle

## Sources

**HIGH confidence:**
- Electron official docs: `/Users/lexchristopherson/Developer/claude-code-resources/gsd-ide/source-repos/electron/docs/tutorial/process-model.md`
- Electron IPC docs: `/Users/lexchristopherson/Developer/claude-code-resources/gsd-ide/source-repos/electron/docs/tutorial/ipc.md`
- Electron utility process docs: `/Users/lexchristopherson/Developer/claude-code-resources/gsd-ide/source-repos/electron/docs/api/utility-process.md`
- Infinite memory spec: `/Users/lexchristopherson/Developer/claude-code-resources/gsd-tui/artifacts/research/2026-01-31-infinite-memory-system-spec.md`

**MEDIUM confidence:**
- Pi mono structure: Observed in `/Users/lexchristopherson/Developer/claude-code-resources/gsd-ide/source-repos/pi-mono/packages/agent/`
- OpenClaw gateway pattern: Observed in `/Users/lexchristopherson/Developer/claude-code-resources/gsd-ide/source-repos/openclaw/src/gateway/`
- Monaco integration: Standard web embedding pattern (no Electron-specific integration needed)

**Key architectural decisions verified:**
- Electron multi-process model (main/renderer/utility) → Official docs
- Utility process for agent isolation → Official Electron API
- MessagePort for direct renderer ↔ utility communication → Official Electron API
- Context isolation + preload scripts → Official security model
- Embedded databases in Node.js processes → LanceDB/Kuzu/SQLite support Node.js
- OpenClaw as embedded service → Observed in OpenClaw codebase (TypeScript/Node.js server)
- Pi agent as library → Observed in Pi mono packages (importable runtime)
