# Domain Pitfalls: GSD IDE

**Domain:** Chat-centric Electron IDE with embedded agent, memory system, and Telegram integration
**Researched:** 2026-01-31
**Overall confidence:** HIGH

## Executive Summary

This Electron-based IDE combines multiple high-risk components: native database modules (LanceDB, Kuzu, better-sqlite3), long-running agent processes, Monaco editor integration, and bidirectional Telegram communication. Each introduces distinct failure modes that compound when combined. The most critical risks center on **native module bundling across platforms**, **memory leaks from IPC/agent communication**, and **state recovery after crashes**. Secondary risks include **Monaco offline loading**, **Telegram bot reliability**, and **multi-window state synchronization**.

---

## Critical Pitfalls (Causes Rewrites or Major Failures)

### Pitfall 1: Native Module ABI Mismatch on Installation

**What goes wrong:** LanceDB, Kuzu, and better-sqlite3 contain native `.node` bindings. Electron uses a different Node.js ABI than system Node.js (BoringSSL vs OpenSSL, different V8 versions). Installing with `npm install` produces bindings compiled for Node.js, not Electron. On launch, the app crashes with `NODE_MODULE_VERSION $XYZ mismatch`.

**Why it happens:** Standard npm install doesn't know about Electron's ABI. Native modules must be recompiled against Electron's headers using `@electron/rebuild` or equivalent.

**Consequences:**
- App doesn't launch at all
- Works in development (if using Node.js) but fails when packaged
- Silent failures in CI/CD if rebuild step missing

**Prevention:**
1. Use `@electron/rebuild` after every `npm install`
2. Add postinstall script: `"postinstall": "electron-rebuild"`
3. For each native module, verify prebuilt binaries exist for target Electron version + platform
4. Test packaged app on each platform (macOS/Windows/Linux) before release

**Detection:**
- Error message contains `NODE_MODULE_VERSION` mismatch
- Stack trace shows failure when requiring `.node` file
- Module loads in Node.js but not in Electron

**Sources:**
- [Using Native Node Modules | Electron](https://www.electronjs.org/docs/latest/tutorial/using-native-node-modules)
- [Native Modules | Electron React Boilerplate](https://electron-react-boilerplate.js.org/docs/native-modules)
- Electron source: `source-repos/electron/docs/tutorial/using-native-node-modules.md`

---

### Pitfall 2: Native Module Bundling Breaks Webpack/Vite

**What goes wrong:** Bundlers (Webpack, Vite, Rollup) try to parse and bundle `.node` files as JavaScript. They fail because:
1. `.node` files are binary, not parseable
2. Native modules use dynamic `require()` that bundlers can't trace
3. File paths change after bundling, breaking runtime `require()`

**Why it happens:** Bundlers assume all code is JavaScript. Native modules are fundamentally incompatible with bundling without explicit configuration.

**Consequences:**
- Build fails with cryptic errors about unparseable files
- Build succeeds but app crashes at runtime (bundler inlined wrong path)
- Native modules excluded from bundle, missing at runtime

**Prevention:**
1. Mark all native modules as **externals** in bundler config:
   ```js
   // Webpack
   externals: {
     '@lancedb/lancedb': 'commonjs @lancedb/lancedb',
     'better-sqlite3': 'commonjs better-sqlite3'
   }
   ```
2. For macOS code signing: exclude `.node` files from ASAR archive (they must be code-signed separately)
3. Use `asarUnpack` in electron-builder:
   ```json
   "asarUnpack": ["**/*.node"]
   ```
4. Test packaged app, not just dev mode (bundling issues only appear in production)

**Detection:**
- Build warnings about unresolved modules
- Runtime error: `Cannot find module` for native dependency
- macOS: code signing failures if `.node` files in ASAR

**Sources:**
- [Native Modules | Electron React Boilerplate](https://electron-react-boilerplate.js.org/docs/native-modules)
- [Using native modules in Electron](https://www.bigbinary.com/blog/native-modules-electron)
- [Electron, chokidar, and native Node.js modules: A horror story](https://www.hendrik-erz.de/post/electron-chokidar-and-native-nodejs-modules-a-horror-story-from-integration-hell)

---

### Pitfall 3: Memory Leaks from Unregistered IPC Listeners

**What goes wrong:** The IDE will have frequent IPC communication between main and renderer processes (agent updates, file changes, terminal output, memory queries). Each `ipcMain.on()` or `ipcRenderer.on()` listener persists forever unless explicitly removed. After window reloads, context switches, or project changes, old listeners accumulate, consuming memory and potentially processing events twice.

**Why it happens:** Electron doesn't auto-cleanup IPC listeners. Renderer process reloads (hot reload, navigation, crash recovery) leave listeners in main process. Main process listeners outlive renderer contexts.

**Consequences:**
- Memory grows unbounded over hours of use
- App slows down as duplicate handlers fire
- Eventually crashes with out-of-memory error
- Particularly bad with frequent `webContents.send()` calls (every agent message, terminal line, file change)

**Prevention:**
1. Use `ipcMain.handleOnce()` for one-shot handlers
2. Track and remove listeners on window close:
   ```ts
   window.on('closed', () => {
     ipcMain.removeHandler('channel-name');
     ipcMain.removeAllListeners('channel-name');
   });
   ```
3. In renderer, use cleanup on unmount:
   ```ts
   useEffect(() => {
     const handler = (event, data) => { /* ... */ };
     ipcRenderer.on('channel', handler);
     return () => ipcRenderer.removeListener('channel', handler);
   }, []);
   ```
4. Monitor process.memoryUsage().rss (not just JS heap) - native memory leaks don't show in heap snapshots

**Detection:**
- Memory usage increases linearly with app runtime
- Multiple handlers fire for same event
- `ipcMain.listenerCount('channel')` shows growing count

**Sources:**
- [Memory leak when passing IPC events over contextBridge](https://github.com/electron/electron/issues/27039)
- [Possible ipc memory leak](https://github.com/electron/electron/issues/705)
- [Debugging and Troubleshooting Common Electron Issues](https://blog.openreplay.com/debugging-troubleshooting-electron-issues/)
- [Diagnosing and Fixing Memory Leaks in Electron Applications](https://www.mindfulchase.com/explore/troubleshooting-tips/frameworks-and-libraries/diagnosing-and-fixing-memory-leaks-in-electron-applications.html)

---

### Pitfall 4: Event Listener Accumulation in Long-Running Agent

**What goes wrong:** The embedded Pi agent and OpenClaw gateway run continuously. Event emitters (file watchers, Telegram listeners, LLM stream handlers, database change listeners) accumulate over time. Each session adds new listeners without cleaning up previous ones. Node.js emits `MaxListenersExceededWarning` then continues leaking memory.

**Why it happens:** Agent code uses `on()` instead of `once()`, doesn't track listener lifecycle, and re-registers on every operation (e.g., new session = new file watcher, but old watcher still exists).

**Consequences:**
- Memory leaks in main process (agent memory separate from renderer)
- Duplicate event processing (file saved once, triggers multiple handler executions)
- Performance degradation over hours/days
- Agent becomes unreliable (actions fire multiple times)

**Prevention:**
1. Use `once()` for single-use events
2. Store listener references and call `removeListener()` on cleanup:
   ```ts
   const handler = () => { /* ... */ };
   emitter.on('event', handler);
   // Later...
   emitter.removeListener('event', handler);
   ```
3. Set reasonable `maxListeners` and log when exceeded (signals bug)
4. Implement lifecycle hooks: `agent.shutdown()` that cleans all listeners
5. Use AbortController for cancellable operations

**Detection:**
- Node.js warnings: `MaxListenersExceededWarning`
- Memory grows in main process (check Activity Monitor/Task Manager)
- Events fire multiple times

**Sources:**
- [Top Strategies to Prevent Memory Leaks in Electron Apps](https://infinitejs.com/posts/top-strategies-prevent-memory-leaks-electron-apps/)
- [Debugging Electron Memory Usage](https://seenaburns.com/debugging-electron-memory-usage/)
- Pi source: `source-repos/pi-mono/AGENTS.md` (no inline imports, proper cleanup patterns)

---

### Pitfall 5: State Recovery Failure After Crash

**What goes wrong:** The IDE crashes (renderer process, main process, or agent crash). User restarts. App attempts to restore:
- Conversation history
- Open files and editor state
- GSD roadmap progress
- Memory database connections
- Telegram session

One of these fails to restore (corrupted state, database lock, incomplete write), causing:
1. Crash loop (recovery fails, crashes again immediately)
2. Data loss (last N messages/edits missing)
3. Inconsistent state (UI shows old data, database has new data)

**Why it happens:**
- State written to multiple places (conversation in JSONL, GSD state in files, memory in DBs, editor state in localStorage)
- No atomic commits across storages
- Databases locked if previous process didn't shutdown cleanly (SQLite WAL files)
- Electron's crash recovery doesn't coordinate application-level state

**Consequences:**
- User loses work (uncommitted code, conversation context)
- Corrupted databases require manual repair
- App becomes unusable until state manually deleted
- User loses trust in auto-save/recovery

**Prevention:**
1. **Crash reporting:** Initialize `crashReporter` before `app.on('ready')`:
   ```ts
   crashReporter.start({
     submitURL: 'https://your-crash-server.com',
     uploadToServer: true
   });
   ```
2. **Graceful shutdown:** Register handlers for all exit paths:
   ```ts
   app.on('before-quit', async () => {
     await agent.shutdown(); // Close DBs, flush logs
     await saveAllState();
   });
   ```
3. **Atomic state writes:** Write to temp file, then rename (atomic on POSIX):
   ```ts
   await fs.writeFile('/path/.tmp', data);
   await fs.rename('/path/.tmp', '/path/state.json');
   ```
4. **Database recovery:** SQLite WAL mode + checkpoint on shutdown:
   ```ts
   db.pragma('journal_mode = WAL');
   // On shutdown:
   db.pragma('wal_checkpoint(TRUNCATE)');
   db.close();
   ```
5. **Crash dumps:** Store in app data dir, upload on next launch
6. **Recovery mode:** Detect repeated crashes (within 10s), offer "safe mode" (disable agent, start fresh)

**Detection:**
- `render-process-gone` event fires
- Crash dumps in `app.getPath('crashDumps')`
- State files have mismatched timestamps (conversation file newer than GSD state)

**Sources:**
- [crashReporter | Electron](https://www.electronjs.org/docs/latest/api/crash-reporter)
- [fix: render process crash handling](https://github.com/electron/electron/pull/34428)
- [Debugging Native Crashes in Electron Apps on Windows](https://felixrieseberg.com/debugging-electron-apps-on-windows/)

---

## Native Module Pitfalls (Electron-Specific)

### Pitfall 6: Cross-Platform Native Module Prebuilds Missing

**What goes wrong:** LanceDB, Kuzu, better-sqlite3 ship prebuilt `.node` binaries for common platforms. But:
- Missing prebuilds for ARM64 Windows (new architecture)
- Missing prebuilds for musl Linux (Alpine-based systems)
- User on unsupported platform runs `npm install`, build-from-source fails (no compiler installed)

**Why it happens:** Native module maintainers can't prebuild for every platform/arch combination. Users often don't have build tools (Python, C++ compiler, node-gyp).

**Consequences:**
- Installation fails on some platforms
- User gets cryptic Python/gyp errors
- App works on dev machine (macOS) but fails on Windows
- CI builds fail intermittently

**Prevention:**
1. Document required platforms: macOS (x64/ARM64), Windows (x64/ARM64), Linux (x64/ARM64, glibc only)
2. Test installation on all platforms in CI
3. For missing prebuilds, provide build instructions:
   ```
   # Windows: Install Visual Studio Build Tools
   # macOS: Install Xcode Command Line Tools
   # Linux: sudo apt install build-essential python3
   ```
4. Consider vendoring prebuilt binaries for critical modules
5. Detect platform on first run, show error if native modules not loaded

**Detection:**
- `npm install` fails with `node-gyp` errors
- Error mentions Python not found or missing compiler
- Platform-specific: Works on macOS, fails on Windows

**Sources:**
- [Using Native Node Modules | Electron](https://www.electronjs.org/docs/latest/tutorial/using-native-node-modules)
- LanceDB source: `source-repos/lancedb/nodejs/README.md` (lists supported platforms)

---

### Pitfall 7: Windows `win_delay_load_hook` Missing

**What goes wrong:** On Windows, native modules link against `node.dll` by default. But Electron 4+ exports Node symbols from `electron.exe`, not `node.dll`. Without delay-load hook, module loading fails with:
```
Module did not self-register
The specified procedure could not be found
```

**Why it happens:** `node-gyp` includes delay-load hook by default, but some modules override it or disable it in `binding.gyp`. Older modules compiled before Electron 4 don't have the hook.

**Consequences:**
- Native modules fail to load on Windows only
- macOS/Linux work fine, Windows broken (hard to catch if dev uses Mac)
- Cryptic error messages (doesn't mention Electron or ABI)

**Prevention:**
1. Verify `binding.gyp` has `'win_delay_load_hook': 'true'` (not `'false'`)
2. Test packaged app on Windows for every release
3. Check module's GitHub issues for Windows compatibility
4. If module doesn't have hook, fork and patch `binding.gyp`

**Detection:**
- Error only on Windows
- Error message: "Module did not self-register" or "procedure could not be found"
- Works in Node.js, fails in Electron

**Sources:**
- Electron source: `source-repos/electron/docs/tutorial/using-native-node-modules.md` (section on `win_delay_load_hook`)

---

### Pitfall 8: macOS Code Signing Breaks Native Modules

**What goes wrong:** Native `.node` files must be code-signed on macOS. If they're inside the ASAR archive, they can't be signed (ASAR is read-only at runtime). App notarization fails or macOS blocks execution.

**Why it happens:** Default electron-builder config puts everything in `app.asar`. Code signing must happen before ASAR packaging, but `.node` files need to be accessible for signing.

**Consequences:**
- App launches on macOS but native modules fail to load (security policy blocks unsigned code)
- Gatekeeper blocks app on first launch
- Can't distribute via Mac App Store
- Notarization fails

**Prevention:**
1. Exclude `.node` files from ASAR:
   ```json
   // electron-builder config
   {
     "asarUnpack": ["**/*.node"]
   }
   ```
2. Code sign `.node` files individually before packaging:
   ```sh
   codesign --force --sign "Developer ID" path/to/module.node
   ```
3. Use `electron-builder`'s `afterSign` hook for automated signing
4. Test on macOS with SIP enabled (System Integrity Protection)

**Detection:**
- macOS error: "Code signature invalid"
- Console logs: `code signature not valid`
- Notarization report shows unsigned `.node` files

**Sources:**
- [Using native modules in Electron](https://www.bigbinary.com/blog/native-modules-electron)
- [Electron, chokidar, and native Node.js modules: A horror story](https://www.hendrik-erz.de/post/electron-chokidar-and-native-nodejs-modules-a-horror-story-from-integration-hell)

---

## Performance Pitfalls

### Pitfall 9: Blocking Main Process with Synchronous Operations

**What goes wrong:** Main process performs long-running operations synchronously:
- Database queries (LanceDB vector search, Kuzu graph traversal)
- File I/O (`fs.readFileSync`, `fs.writeFileSync`)
- Agent LLM requests (waiting for response)
- Git operations (`git log`, `git diff`)

UI freezes because main process also runs the UI thread. User can't interact, app appears hung.

**Why it happens:** Node.js offers sync/async variants for many APIs. Developers use sync for simplicity. Electron's main process is single-threaded - blocking it blocks everything.

**Consequences:**
- App freezes during operations (unresponsive to clicks, window dragging)
- User Force Quits, thinking app crashed
- Poor UX compared to native IDEs (VS Code never freezes)
- macOS shows "beach ball of death"

**Prevention:**
1. **Never use sync APIs in main process:**
   - `fs.readFileSync` → `fs.promises.readFile`
   - `child_process.execSync` → `child_process.exec` with callback
2. **Offload heavy work to worker threads:**
   ```ts
   const { Worker } = require('worker_threads');
   const worker = new Worker('./agent-worker.js');
   worker.postMessage({ action: 'query', data });
   ```
3. **Use utility process (Electron 29+):**
   ```ts
   const { utilityProcess } = require('electron');
   const child = utilityProcess.fork('./heavy-task.js');
   ```
4. **For agent, run in separate process (already planned):**
   - Main process communicates via IPC/MessagePort
   - Agent process handles LLM, memory, file ops
5. **Profile with Chrome DevTools:** Check for long tasks in main process

**Detection:**
- App UI freezes
- Chrome DevTools Performance tab shows long tasks in main thread
- macOS Activity Monitor shows "Not Responding"

**Sources:**
- Electron source: `source-repos/electron/docs/tutorial/performance.md` (section on blocking main process)
- [Performance | Electron](https://www.electronjs.org/docs/latest/tutorial/performance)

---

### Pitfall 10: Carelessly Including Large npm Modules

**What goes wrong:** App requires a module with massive dependency tree. Example from Electron docs: `isOnline` module depended on module with 100,000-line JSON file. Loading the module parses the JSON, taking seconds on slow machines.

For this IDE:
- Monaco Editor includes all language definitions (even if only using TypeScript/Python)
- GSD framework pulls in unused roadmap templates
- Pi agent includes all LLM provider SDKs (even if only using Anthropic)

**Why it happens:** npm install downloads everything. `require()` executes module code immediately. No tree-shaking at runtime.

**Consequences:**
- Slow app startup (5-10 seconds to ready)
- Large bundle size (200MB+ app)
- High memory usage even at idle
- Poor first impression (user waits, thinks app is broken)

**Prevention:**
1. **Audit dependencies before adding:**
   ```sh
   node --cpu-prof --heap-prof -e "require('module-name')"
   # Check .cpuprofile and .heapprofile in Chrome DevTools
   ```
2. **Use dynamic imports for optional features:**
   ```ts
   // Only load Monaco language when needed
   if (fileType === 'python') {
     await import('monaco-editor/esm/vs/basic-languages/python/python.js');
   }
   ```
3. **Bundle code to single file** (reduces `require()` overhead)
4. **Lazy-load heavy modules:**
   ```ts
   // Don't require at top of file
   function analyzeCode() {
     const analyzer = require('heavy-analyzer'); // Load on demand
   }
   ```
5. **Check bundle size in CI:** Fail if over threshold

**Detection:**
- `npm install` takes minutes
- `node_modules` is gigabytes
- Startup time increases after adding dependency
- CPU profile shows time in module loading

**Sources:**
- Electron source: `source-repos/electron/docs/tutorial/performance.md` (section on carelessly including modules)

---

### Pitfall 11: Renderer Process Blocking (UI Jank)

**What goes wrong:** Renderer process executes heavy JavaScript:
- Parsing large files in editor
- Rendering 1000+ item lists (GSD registry with many projects)
- Updating Monaco editor with large diff
- Processing agent message stream in real-time

UI becomes unresponsive, scrolling stutters, animations drop frames.

**Why it happens:** JavaScript is single-threaded. Long-running sync code blocks rendering. Target is 60fps = 16.6ms per frame. Any task over 16ms causes jank.

**Consequences:**
- Choppy scrolling
- Delayed keyboard input
- Animations stutter
- User perceives app as slow/broken

**Prevention:**
1. **Use `requestIdleCallback()` for low-priority work:**
   ```ts
   requestIdleCallback(() => {
     // Index project files, update stats, etc.
   });
   ```
2. **Use Web Workers for heavy computation:**
   ```ts
   const worker = new Worker('parser-worker.js');
   worker.postMessage({ code, language });
   worker.onmessage = (e) => { /* use result */ };
   ```
3. **Virtualize long lists** (only render visible items):
   ```ts
   // For GSD project registry with 100+ projects
   <VirtualList items={projects} itemHeight={50} />
   ```
4. **Debounce/throttle rapid updates:**
   ```ts
   // Agent message stream: update UI max 60fps
   const throttled = throttle(updateUI, 16);
   stream.on('data', throttled);
   ```
5. **Profile with Performance tab:** Look for long tasks

**Detection:**
- Scrolling feels choppy
- Keyboard input delayed
- Chrome DevTools Performance: long tasks, dropped frames
- CPU usage spikes in renderer process

**Sources:**
- Electron source: `source-repos/electron/docs/tutorial/performance.md` (section on blocking renderer)
- [Performance | Electron](https://www.electronjs.org/docs/latest/tutorial/performance)

---

### Pitfall 12: Memory Leaks from Detached DOM Nodes

**What goes wrong:** React/UI components create DOM nodes (Monaco editor instances, terminal sessions, project cards). Component unmounts but JavaScript still holds references to DOM nodes. Garbage collector can't free memory.

For this IDE:
- Switching projects leaves old Monaco editor in memory
- Closing terminal tabs doesn't destroy terminal instance
- GSD dashboard re-renders but keeps old roadmap DOM

**Why it happens:** Event listeners on DOM nodes, closures capturing DOM references, global variables holding component instances.

**Consequences:**
- Memory grows with each project switch
- After 10+ project switches, app uses 2GB+ RAM
- Eventually crashes with out-of-memory
- GC pauses become noticeable (UI freezes)

**Prevention:**
1. **Dispose Monaco editor on unmount:**
   ```ts
   useEffect(() => {
     const editor = monaco.editor.create(el, options);
     return () => editor.dispose(); // Critical!
   }, []);
   ```
2. **Remove event listeners on cleanup:**
   ```ts
   useEffect(() => {
     const handler = () => { /* ... */ };
     element.addEventListener('click', handler);
     return () => element.removeEventListener('click', handler);
   }, []);
   ```
3. **Clear references in cleanup:**
   ```ts
   useEffect(() => {
     const cache = new Map();
     return () => cache.clear();
   }, []);
   ```
4. **Use WeakMap/WeakSet for caches** (auto-garbage collected)
5. **Profile with Memory tab:** Take heap snapshot, look for detached nodes

**Detection:**
- Memory usage increases with each project switch
- Heap snapshot shows thousands of detached DOM nodes
- DevTools Memory: Detached DOM tree count growing

**Sources:**
- [Debugging Electron Memory Usage](https://seenaburns.com/debugging-electron-memory-usage/)
- [Top Strategies to Prevent Memory Leaks in Electron Apps](https://infinitejs.com/posts/top-strategies-prevent-memory-leaks-electron-apps/)

---

## Integration Pitfalls

### Pitfall 13: Monaco Editor CDN Loading in Offline Electron

**What goes wrong:** Monaco Editor's default loader fetches files from jsDelivr CDN. In Electron with `nodeIntegration: false` and strict CSP, CDN requests:
1. Violate Content Security Policy (blocked)
2. Require internet (offline IDE broken)
3. Fail with CORS errors

Editor shows blank screen or "loading..." forever.

**Why it happens:** `@monaco-editor/react` defaults to CDN loading for web apps. Electron needs local files.

**Consequences:**
- Editor doesn't load at all
- App appears broken on first run
- Can't use IDE offline (airplane, poor connection)
- User blames IDE, not network

**Prevention:**
1. **Configure loader to use local paths:**
   ```ts
   import { loader } from '@monaco-editor/react';
   import * as monaco from 'monaco-editor';

   loader.config({ monaco });
   ```
2. **Or use `monaco-editor-webpack-plugin`:**
   ```js
   new MonacoWebpackPlugin({
     languages: ['typescript', 'python', 'rust', 'go'],
     features: ['!gotoSymbol'] // Exclude unused features
   });
   ```
3. **Set CSP to allow local resources only:**
   ```html
   <meta http-equiv="Content-Security-Policy"
         content="default-src 'self'; script-src 'self'">
   ```
4. **Test without internet connection** (disconnect WiFi, try to load editor)

**Detection:**
- Network tab shows failed requests to `cdn.jsdelivr.net`
- Console errors: "Blocked by CSP" or "ERR_INTERNET_DISCONNECTED"
- Editor div stays empty

**Sources:**
- [Using @monaco-editor/react in Electron without Internet Connection](https://www.jameskerr.blog/posts/offline-monaco-editor-in-electron/)
- [Why monaco-editor doesn't work well in electron?](https://github.com/microsoft/monaco-editor/issues/2285)
- [Electron and Monaco-Editor Problem](https://github.com/Microsoft/monaco-editor/issues/888)

---

### Pitfall 14: Monaco Web Workers Fail in Electron

**What goes wrong:** Monaco spawns Web Workers for language services (TypeScript type checking, syntax highlighting). Workers fail to load in Electron due to:
- `app://` protocol not recognized by Worker constructor
- Same-origin policy violations
- Worker script path incorrect after bundling

Language features break (no autocomplete, no error squiggles).

**Why it happens:** Monaco expects browser environment with `http://` origins. Electron uses custom protocol (`file://` or `app://`). Worker security model stricter than main thread.

**Consequences:**
- TypeScript editor works but no IntelliSense
- Syntax errors not highlighted
- Go-to-definition broken
- Editor degrades to plain text

**Prevention:**
1. **Disable `webSecurity` in development only:**
   ```ts
   new BrowserWindow({
     webPreferences: {
       webSecurity: false, // DEV ONLY!
     }
   });
   ```
2. **In production, use custom protocol handler:**
   ```ts
   protocol.registerFileProtocol('app', (request, callback) => {
     const url = request.url.replace('app://', '');
     callback({ path: path.join(__dirname, url) });
   });
   ```
3. **Configure Monaco worker paths:**
   ```ts
   self.MonacoEnvironment = {
     getWorkerUrl: (moduleId, label) => {
       return './monaco-worker.js'; // Bundled worker
     }
   };
   ```
4. **Test language features:** Open TypeScript file, trigger autocomplete, check for errors

**Detection:**
- Console error: "Failed to construct 'Worker'"
- No autocomplete suggestions in editor
- TypeScript errors not shown

**Sources:**
- [Using @monaco-editor/react in Electron without Internet Connection](https://www.jameskerr.blog/posts/offline-monaco-editor-in-electron/)
- [Why monaco-editor doesn't work well in electron?](https://github.com/microsoft/monaco-editor/issues/2285)

---

### Pitfall 15: Telegram Bot Rate Limiting Causes Notification Loss

**What goes wrong:** IDE sends notifications to Telegram for every checkpoint, status update, error. Under load (agent executing phase with 50 file changes, each triggering notification), bot exceeds Telegram's rate limit:
- 1 message/second per chat
- 30 messages/second globally

Telegram returns `429 Too Many Requests`. Bot gets temporarily banned. Notifications lost.

**Why it happens:** IDE sends messages eagerly without rate limiting. During rapid operations (bulk file changes, continuous deployment), message rate spikes.

**Consequences:**
- User misses critical checkpoint notifications
- Bot stops working for 10+ minutes (ban period)
- User thinks IDE is broken ("why isn't it asking me?")
- Lost notifications can't be recovered (queue not persisted)

**Prevention:**
1. **Implement message queue with rate limiting:**
   ```ts
   const queue = new MessageQueue({
     maxRate: 1, // 1 msg/sec per chat
     interval: 1000
   });
   queue.enqueue(chatId, message);
   ```
2. **Batch related notifications:**
   ```ts
   // Instead of 50 notifications:
   // "Changed file A", "Changed file B", ...
   // Send one:
   // "Changed 50 files: A, B, C... (see full list)"
   ```
3. **Use edit message for status updates:**
   ```ts
   // Don't send 10 messages for progress
   const msg = await bot.sendMessage(chat, 'Processing...');
   for (let i = 0; i < 10; i++) {
     await bot.editMessageText('Processing... ' + i + '/10', msg);
   }
   ```
4. **Handle 429 gracefully:**
   ```ts
   try {
     await bot.sendMessage(chat, text);
   } catch (err) {
     if (err.code === 429) {
       await delay(err.parameters.retry_after * 1000);
       // Retry
     }
   }
   ```
5. **Monitor rate limit headroom** (track messages/sec in metrics)

**Detection:**
- Error: `429 Too Many Requests`
- Error response includes `retry_after` seconds
- Notifications stop arriving in Telegram

**Sources:**
- [Telegram Bot API Rate Limits](https://www.w3tutorials.net/blog/what-is-rate-limit-of-accessing-telegram-bot-apis/)
- [Building Robust Telegram Bots](https://henrywithu.com/building-robust-telegram-bots/)
- [Bots FAQ](https://core.telegram.org/bots/faq)

---

### Pitfall 16: Telegram Bot Dies on Long-Running Tasks

**What goes wrong:** Bot handler performs long-running task synchronously (e.g., user sends `/analyze-project`, agent spends 2 minutes analyzing). Bot's event loop blocks, can't respond to other messages. Telegram API sends updates, bot doesn't ACK them. Eventually Telegram marks bot offline.

**Why it happens:** grammY (or other bot frameworks) expect handlers to complete quickly. Long tasks block event loop. Telegram expects updates to be ACKed within 30 seconds.

**Consequences:**
- Bot appears offline to Telegram
- Other users' messages go unhandled
- Telegram stops sending updates
- Bot must restart to recover

**Prevention:**
1. **Offload long tasks to background queue:**
   ```ts
   bot.command('analyze', async (ctx) => {
     await ctx.reply('Analysis started...');
     // Don't await - return immediately
     processAnalysisInBackground(ctx.chat.id);
   });
   ```
2. **Use worker threads for heavy work:**
   ```ts
   const worker = new Worker('./analyzer.js');
   worker.postMessage({ chatId, projectPath });
   worker.on('message', (result) => {
     bot.telegram.sendMessage(chatId, result);
   });
   ```
3. **Set up process manager for bot (pm2, systemd):**
   ```sh
   pm2 start bot.js --name telegram-gateway
   ```
4. **Monitor bot health:** Ping bot API every minute, restart if offline

**Detection:**
- Bot status: Offline in Telegram
- Logs show no activity despite messages sent
- grammY error: "Update timeout"

**Sources:**
- [Building Robust Telegram Bots](https://henrywithu.com/building-robust-telegram-bots/)
- [How to Run Your Telegram Bot 24/7](https://mangohost.net/blog/how-to-run-your-telegram-bot-24-7-vps-automation-parsing-and-uptime-without-headaches/)

---

### Pitfall 17: LSP Server Process Management Leaks

**What goes wrong:** IDE spawns LSP servers (TypeScript, Python, Rust, Go) as child processes. When user switches projects or closes files, servers aren't killed. Over time, dozens of zombie LSP processes accumulate, consuming CPU/RAM.

**Why it happens:** Child processes don't auto-terminate when parent drops reference. IDE must explicitly `kill()` them. Easy to forget in error paths (project crash, window force-closed).

**Consequences:**
- RAM usage grows unbounded (each LSP server = 50-200MB)
- CPU usage high even at idle (zombie servers still analyzing)
- Eventually system runs out of resources
- User force-quits IDE, leaves 20 orphaned LSP processes

**Prevention:**
1. **Track all spawned child processes:**
   ```ts
   const lspProcesses = new Map<ProjectId, ChildProcess>();
   const proc = spawn('typescript-language-server', args);
   lspProcesses.set(projectId, proc);
   ```
2. **Kill on project close:**
   ```ts
   function closeProject(projectId) {
     const proc = lspProcesses.get(projectId);
     if (proc) {
       proc.kill('SIGTERM');
       lspProcesses.delete(projectId);
     }
   }
   ```
3. **Use `tree-kill` to kill process tree** (LSP server may spawn subprocesses)
4. **Clean up on app quit:**
   ```ts
   app.on('will-quit', () => {
     for (const proc of lspProcesses.values()) {
       proc.kill();
     }
   });
   ```
5. **Monitor zombie processes:** Check `ps aux | grep language-server` periodically

**Detection:**
- Activity Monitor shows many `typescript-language-server` processes
- RAM usage keeps growing
- Processes persist after closing IDE

**Sources:**
- [Language Server Extension Guide](https://code.visualstudio.com/api/language-extensions/language-server-extension-guide)
- General knowledge of child process management in Node.js

---

## Cross-Platform Pitfalls

### Pitfall 18: File Path Separators Break on Windows

**What goes wrong:** Code uses hardcoded `/` (Unix separator). On Windows, paths use `\`. Features break:
- File discovery (scanning for `.planning/` folders)
- Opening files in editor (path doesn't resolve)
- Git operations (Git on Windows can use either separator, but inconsistent)

**Why it happens:** Developer uses macOS, tests on macOS. Windows path handling different. Node.js `path` module exists but not always used.

**Consequences:**
- IDE works on macOS/Linux, broken on Windows
- Specific failure: GSD project registry doesn't find projects (hardcoded `/` in glob pattern)
- User reports "IDE doesn't find my projects"

**Prevention:**
1. **Always use `path.join()` and `path.resolve()`:**
   ```ts
   // Wrong
   const configPath = projectPath + '/.planning/config.json';

   // Right
   const configPath = path.join(projectPath, '.planning', 'config.json');
   ```
2. **Use `path.sep` for separator:**
   ```ts
   const parts = filePath.split(path.sep);
   ```
3. **Normalize paths from external sources:**
   ```ts
   const normalized = path.normalize(userInput);
   ```
4. **Test on Windows in CI** (GitHub Actions supports Windows runners)
5. **Use cross-platform glob libraries** (globby, fast-glob handle separators)

**Detection:**
- File operations fail on Windows only
- Error: `ENOENT: no such file or directory`
- Path in error message has mixed separators: `C:\Users\foo/.planning/config.json`

**Sources:**
- [4 must-know tips for building cross platform Electron apps](https://blog.avocode.com/4-must-know-tips-for-building-cross-platform-electron-apps-f3ae9c2bffff)
- General Node.js path handling knowledge

---

### Pitfall 19: Database File Locks on Windows

**What goes wrong:** SQLite, LanceDB, Kuzu create lock files (`.db-wal`, `.db-shm` for SQLite). On Windows, file locks are more aggressive than Unix. If IDE crashes without closing DB connections:
- Lock files remain
- Next launch can't open database (file locked by dead process)
- User sees "database locked" error
- Must manually delete lock files or restart machine

**Why it happens:** Windows locks files at OS level, even after process exits. Unix releases locks on process death. SQLite WAL mode exacerbates this (more lock files).

**Consequences:**
- IDE won't start after crash (database locked)
- User data inaccessible
- User forced to manually clean up lock files (bad UX)
- Support requests: "IDE says database locked, what do?"

**Prevention:**
1. **Always close databases on exit:**
   ```ts
   app.on('before-quit', () => {
     db.pragma('wal_checkpoint(TRUNCATE)');
     db.close();
   });
   ```
2. **Handle crashes gracefully:**
   ```ts
   process.on('uncaughtException', (err) => {
     try { db.close(); } catch {}
     process.exit(1);
   });
   ```
3. **On startup, detect stale locks:**
   ```ts
   const lockFile = dbPath + '-shm';
   if (fs.existsSync(lockFile)) {
     // Check if owning process exists
     // If not, delete lock file
   }
   ```
4. **Use `PRAGMA busy_timeout`:**
   ```ts
   db.pragma('busy_timeout = 5000'); // Wait 5s if locked
   ```
5. **Test crash recovery on Windows**

**Detection:**
- Error: `database is locked`
- Lock files (`.db-wal`, `.db-shm`) exist after IDE closed
- Only on Windows (macOS/Linux recover fine)

**Sources:**
- [better-sqlite3 README](https://github.com/WiseLibs/better-sqlite3)
- General SQLite WAL mode knowledge

---

### Pitfall 20: Native Module Architecture Mismatch (ARM vs x64)

**What goes wrong:** Developer builds on M1 Mac (ARM64). Builds Electron app, packages it. Ships to user on Intel Mac (x64) or ARM64 Windows. Native modules (LanceDB, better-sqlite3) are ARM64 binaries, won't load on x64.

**Why it happens:** Native modules compile for current architecture by default. Cross-compilation requires explicit configuration.

**Consequences:**
- App crashes on launch (native module load failure)
- Error: `MODULE_NOT_FOUND` or `invalid ELF header` (Linux)
- Windows: `%1 is not a valid Win32 application`
- Works on dev machine, fails for users

**Prevention:**
1. **Use electron-builder's universal build:**
   ```json
   {
     "mac": {
       "target": [
         { "target": "dmg", "arch": ["x64", "arm64", "universal"] }
       ]
     }
   }
   ```
2. **Rebuild native modules for target arch:**
   ```sh
   electron-rebuild --arch=x64
   electron-rebuild --arch=arm64
   ```
3. **CI builds for all architectures:**
   ```yaml
   matrix:
     os: [macos-latest, windows-latest, ubuntu-latest]
     arch: [x64, arm64]
   ```
4. **Test packaged app on all target platforms before release**

**Detection:**
- Error mentions architecture (x64, arm64, ia32)
- Works on dev machine, fails on different architecture
- User reports: "App crashes on my Intel Mac" (you have ARM Mac)

**Sources:**
- [Using Native Node Modules | Electron](https://www.electronjs.org/docs/latest/tutorial/using-native-node-modules)
- electron-builder documentation

---

## "Looks Done But Isn't" Checklist

These are features that appear complete in development but fail in production or real-world usage:

### State Persistence
- [ ] Conversation state persists after app crash
- [ ] GSD roadmap state persists after crash
- [ ] Open files and cursor positions restore correctly
- [ ] Uncommitted editor changes survive restart
- [ ] Memory database handles unclean shutdown (no corruption)
- [ ] Telegram session survives bot restart
- [ ] All state files atomic (no partial writes)

### Multi-Project Handling
- [ ] Switching projects cleans up previous project's resources (Monaco, LSP, DB connections)
- [ ] Running multiple projects simultaneously doesn't cross-contaminate (separate agent instances)
- [ ] Memory usage stable when switching between 10+ projects
- [ ] GSD registry scans work on Windows (file path separators)
- [ ] Registry handles symlinks and junctions (Windows)

### Native Module Bundling
- [ ] Native modules load on macOS (x64 and ARM64)
- [ ] Native modules load on Windows (x64 and ARM64)
- [ ] Native modules load on Linux (x64 and ARM64, glibc)
- [ ] Packaged app works (not just development)
- [ ] macOS: `.node` files code-signed and outside ASAR
- [ ] Windows: `win_delay_load_hook` enabled for all native modules

### Memory Management
- [ ] IPC listeners removed on window close
- [ ] Event listeners removed on component unmount
- [ ] Monaco editor disposed when switching files/projects
- [ ] LSP server processes killed when closing project
- [ ] Terminal sessions destroyed when closing tabs
- [ ] Memory usage stable over 8+ hours of use
- [ ] No detached DOM nodes accumulating

### Offline Functionality
- [ ] Monaco editor loads without internet
- [ ] App starts without internet (no CDN dependencies)
- [ ] Works in degraded mode when API keys missing/invalid
- [ ] Error messages guide user to fix configuration

### Cross-Platform Testing
- [ ] Tested on macOS (Intel and Apple Silicon)
- [ ] Tested on Windows 10/11 (x64 and ARM64)
- [ ] Tested on Linux (Ubuntu, Arch, maybe Alpine)
- [ ] File paths use `path.join()` everywhere (no hardcoded `/`)
- [ ] Database locks release properly on Windows
- [ ] Auto-update works on all platforms

### Telegram Integration
- [ ] Rate limiting prevents 429 errors
- [ ] Long-running tasks don't block bot event loop
- [ ] Bot survives network failures (reconnects automatically)
- [ ] Notifications persist if delivery fails (retry queue)
- [ ] Message history syncs across devices (if user has multiple)

### Crash Recovery
- [ ] Crash reporter initialized early
- [ ] Crash dumps uploaded on next launch
- [ ] Repeated crashes trigger "safe mode" (disable agent)
- [ ] State recovery handles partially written files
- [ ] User doesn't lose work after crash
- [ ] Corrupted databases detected and recovered/rebuilt

### Auto-Update
- [ ] Code signing certificates installed on build machine
- [ ] macOS: app notarized and stapled
- [ ] Windows: app signed with EV certificate (no SmartScreen warning)
- [ ] Auto-update works on first launch (no Squirrel lock issue)
- [ ] Update UI clearly shows progress and requires user consent
- [ ] Failed updates don't brick app (rollback mechanism)

---

## Pitfall-to-Phase Mapping

Guide for which phases need deeper research/testing for these pitfalls:

| Phase Topic | Likely Pitfalls | Mitigation Strategy |
|-------------|----------------|---------------------|
| **Phase 1: Core Electron App** | Pitfall 1 (native module ABI), Pitfall 2 (bundling), Pitfall 18 (file paths) | Test packaged app on all platforms early. Set up native module rebuild in CI. Use `path.join()` from day one. |
| **Phase 2: Monaco Integration** | Pitfall 13 (CDN loading), Pitfall 14 (web workers), Pitfall 12 (detached DOM) | Configure local Monaco loader first. Test offline. Implement editor disposal. |
| **Phase 3: Agent Integration** | Pitfall 3 (IPC leaks), Pitfall 4 (event listeners), Pitfall 9 (blocking main) | Use worker threads or utility process for agent. Strict listener cleanup. Monitor memory. |
| **Phase 4: Memory System** | Pitfall 6 (native prebuilds), Pitfall 19 (DB locks), Pitfall 20 (arch mismatch) | Test DB recovery on Windows. Handle stale locks. Build for all architectures. |
| **Phase 5: Telegram Integration** | Pitfall 15 (rate limiting), Pitfall 16 (long tasks), Pitfall 5 (crash recovery) | Implement message queue. Offload tasks to background. Persist notification queue. |
| **Phase 6: GSD Integration** | Pitfall 5 (state recovery), Pitfall 17 (LSP leaks), Pitfall 11 (UI jank) | Atomic state writes. Track all child processes. Virtualize project list. |
| **Phase 7: Multi-Project** | Pitfall 3 (IPC leaks), Pitfall 12 (detached DOM), Pitfall 17 (LSP leaks) | Resource cleanup on project switch. Separate agent instances. Memory profiling. |
| **Phase 8: Distribution** | Pitfall 8 (code signing), Pitfall 20 (arch), Auto-update pitfalls | Set up signing early. CI matrix for all platforms. Test notarization. |

**General recommendation:** Pitfalls 1-5 are highest priority (can cause complete failures). Address in every phase's research/implementation. Pitfalls 6-12 are medium priority (performance/UX issues). Pitfalls 13+ are specific to integrations (address when implementing that feature).

---

## Sources

### Official Documentation
- [Using Native Node Modules | Electron](https://www.electronjs.org/docs/latest/tutorial/using-native-node-modules)
- [Performance | Electron](https://www.electronjs.org/docs/latest/tutorial/performance)
- [crashReporter | Electron](https://www.electronjs.org/docs/latest/api/crash-reporter)
- [Language Server Extension Guide | Visual Studio Code](https://code.visualstudio.com/api/language-extensions/language-server-extension-guide)
- [Bots FAQ | Telegram](https://core.telegram.org/bots/faq)

### Technical Articles
- [Native Modules | Electron React Boilerplate](https://electron-react-boilerplate.js.org/docs/native-modules)
- [Using native modules in Electron](https://www.bigbinary.com/blog/native-modules-electron)
- [Electron, chokidar, and native Node.js modules: A horror story](https://www.hendrik-erz.de/post/electron-chokidar-and-native-nodejs-modules-a-horror-story-from-integration-hell)
- [Using @monaco-editor/react in Electron without Internet Connection](https://www.jameskerr.blog/posts/offline-monaco-editor-in-electron/)
- [Building Robust Telegram Bots](https://henrywithu.com/building-robust-telegram-bots/)
- [4 must-know tips for building cross platform Electron apps](https://blog.avocode.com/4-must-know-tips-for-building-cross-platform-electron-apps-f3ae9c2bffff)

### Performance & Debugging
- [Debugging Electron Memory Usage](https://seenaburns.com/debugging-electron-memory-usage/)
- [Top Strategies to Prevent Memory Leaks in Electron Apps](https://infinitejs.com/posts/top-strategies-prevent-memory-leaks-electron-apps/)
- [Diagnosing and Fixing Memory Leaks in Electron Applications](https://www.mindfulchase.com/explore/troubleshooting-tips/frameworks-and-libraries/diagnosing-and-fixing-memory-leaks-in-electron-applications.html)
- [Debugging and Troubleshooting Common Electron Issues](https://blog.openreplay.com/debugging-troubleshooting-electron-issues/)
- [Debugging Native Crashes in Electron Apps on Windows](https://felixrieseberg.com/debugging-electron-apps-on-windows/)

### GitHub Issues
- [Memory leak when passing IPC events over contextBridge](https://github.com/electron/electron/issues/27039)
- [Possible ipc memory leak](https://github.com/electron/electron/issues/705)
- [Why monaco-editor doesn't work well in electron?](https://github.com/microsoft/monaco-editor/issues/2285)
- [Electron and Monaco-Editor Problem](https://github.com/Microsoft/monaco-editor/issues/888)
- [Multiple Windows in Electron apps](https://blog.bloomca.me/2025/07/21/multi-window-in-electron.html)
- [fix: render process crash handling](https://github.com/electron/electron/pull/34428)

### Security & Updates
- [Signature Validation Bypass Leading to RCE In Electron-Updater](https://blog.doyensec.com/2020/02/24/electron-updater-update-signature-bypass.html)
- [Auto Update - electron-builder](https://www.electron.build/auto-update.html)
- [Signing your electron app!](https://viral98.github.io/blog/codesigning-electron/)

### Project Source Repositories
- Electron: `source-repos/electron/docs/tutorial/performance.md`
- Electron: `source-repos/electron/docs/tutorial/using-native-node-modules.md`
- Pi: `source-repos/pi-mono/AGENTS.md`
- OpenClaw: `source-repos/openclaw/CLAUDE.md`
- LanceDB: `source-repos/lancedb/nodejs/README.md`
- better-sqlite3: `source-repos/better-sqlite3/README.md`

---

**End of PITFALLS.md**
