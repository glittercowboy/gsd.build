# Requirements: GSD IDE

**Defined:** 2026-01-31
**Core Value:** The GSD flow works end-to-end. A user can take a project from idea to shipped application using GSD phases, with the agent executing autonomously and checkpointing when human input is needed.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Foundation

- [ ] **FNDN-01**: Electron app launches on macOS (Intel + Apple Silicon)
- [ ] **FNDN-02**: Electron app launches on Windows (x64 + ARM64)
- [ ] **FNDN-03**: Electron app launches on Linux (x64 + ARM64, glibc)
- [ ] **FNDN-04**: Context isolation enabled with secure preload scripts
- [ ] **FNDN-05**: Native modules (LanceDB, Kuzu, better-sqlite3) load in packaged app
- [ ] **FNDN-06**: Native modules work on all three platforms
- [ ] **FNDN-07**: IPC communication between main/renderer/utility processes works

### Agent Runtime

- [ ] **AGNT-01**: Pi agent runtime embedded in utility process
- [ ] **AGNT-02**: Agent handles user messages and streams responses
- [ ] **AGNT-03**: All Pi tools work (read, write, edit, bash, grep, glob)
- [ ] **AGNT-04**: User can select LLM provider (Anthropic, OpenAI, Google)
- [ ] **AGNT-05**: User can select model within provider
- [ ] **AGNT-06**: Conversation persists after app restart
- [ ] **AGNT-07**: Context compaction works for long conversations
- [ ] **AGNT-08**: Agent crash doesn't crash entire app (utility process isolation)

### Editor

- [ ] **EDIT-01**: Monaco editor loads without internet (offline/bundled)
- [ ] **EDIT-02**: Syntax highlighting works for TypeScript, JavaScript, Python, Rust, Go, Markdown
- [ ] **EDIT-03**: User can open files in editor from file explorer
- [ ] **EDIT-04**: Multiple files open in tabs simultaneously
- [ ] **EDIT-05**: Inline diff view shows agent changes (before/after)
- [ ] **EDIT-06**: LSP provides autocomplete for TypeScript/JavaScript
- [ ] **EDIT-07**: LSP provides go-to-definition for TypeScript/JavaScript
- [ ] **EDIT-08**: LSP shows errors/warnings inline for TypeScript/JavaScript

### Terminal

- [ ] **TERM-01**: Terminal displays command output from agent
- [ ] **TERM-02**: User can type commands in interactive terminal
- [ ] **TERM-03**: Terminal output appears in conversation context
- [ ] **TERM-04**: Terminal supports colored output (ANSI codes)

### GSD Core

- [ ] **GSD-01**: User can initialize new project via GSD questioning flow
- [ ] **GSD-02**: GSD research phase runs with parallel researcher agents
- [ ] **GSD-03**: GSD generates requirements from user input
- [ ] **GSD-04**: GSD generates roadmap with phases from requirements
- [ ] **GSD-05**: User can plan a phase (research → plan → check)
- [ ] **GSD-06**: User can execute a phase (parallel task execution)
- [ ] **GSD-07**: GSD verifier checks phase completion against requirements
- [ ] **GSD-08**: Agent pauses at checkpoints and waits for user input
- [ ] **GSD-09**: User can respond to checkpoints from IDE
- [ ] **GSD-10**: GSD state persists in .planning/ directory
- [ ] **GSD-11**: Agent makes atomic commits after each completed task

### GSD Dashboard

- [ ] **DASH-01**: Dashboard shows current project's roadmap visually
- [ ] **DASH-02**: Dashboard shows current phase and progress
- [ ] **DASH-03**: Dashboard shows phase status (pending/in-progress/complete)
- [ ] **DASH-04**: Dashboard is prominently visible (chat-centric layout)
- [ ] **DASH-05**: User can click phase to see details

### GSD Registry

- [ ] **REG-01**: IDE scans home directory for GSD projects (.planning/ folders)
- [ ] **REG-02**: Registry shows list of all discovered projects
- [ ] **REG-03**: Registry shows project name, current phase, progress for each
- [ ] **REG-04**: User can switch between projects from registry
- [ ] **REG-05**: Switching projects opens new window for that project

### Memory System

- [ ] **MEM-01**: Layer 0 (Identity) database stores SOUL.md, USER.md, AGENTS.md content
- [ ] **MEM-02**: Layer 1 (Global Knowledge) stores research findings across projects
- [ ] **MEM-03**: Layer 1 stores debugging patterns across projects
- [ ] **MEM-04**: Layer 2 (Project Memory) stores this codebase's patterns
- [ ] **MEM-05**: Layer 2 stores file relationships and decisions for current project
- [ ] **MEM-06**: Memory query latency < 100ms
- [ ] **MEM-07**: Relevant memories auto-injected into agent context before response
- [ ] **MEM-08**: User can view what memories were injected
- [ ] **MEM-09**: Memory persists across app restarts
- [ ] **MEM-10**: Memory databases handle unclean shutdown without corruption

### Telegram Integration

- [ ] **TG-01**: IDE sends notification to Telegram when checkpoint reached
- [ ] **TG-02**: IDE sends notification when phase completes
- [ ] **TG-03**: IDE sends notification when error occurs
- [ ] **TG-04**: User can respond to checkpoint from Telegram
- [ ] **TG-05**: Telegram response routes to correct project/agent
- [ ] **TG-06**: Message queue handles rate limiting (no 429 errors)
- [ ] **TG-07**: Bot reconnects automatically after network failure

### Git Integration

- [ ] **GIT-01**: Agent auto-commits after each GSD task completion
- [ ] **GIT-02**: Commits include task context in message
- [ ] **GIT-03**: UI shows commit history for current project
- [ ] **GIT-04**: User can view commit diff in UI

### Settings & Configuration

- [ ] **SET-01**: User can configure API keys for Anthropic, OpenAI, Google
- [ ] **SET-02**: User can select default LLM provider and model
- [ ] **SET-03**: IDE displays running cost for current session
- [ ] **SET-04**: IDE displays total cost for current project
- [ ] **SET-05**: Settings persist across app restarts
- [ ] **SET-06**: First-run onboarding collects API keys

### Recovery & Reliability

- [ ] **REL-01**: App recovers conversation state after crash
- [ ] **REL-02**: App recovers GSD state after crash
- [ ] **REL-03**: App recovers open files and editor state after crash
- [ ] **REL-04**: Crash reporter collects and stores crash dumps
- [ ] **REL-05**: Crash dumps upload on next launch (with consent)
- [ ] **REL-06**: Editor works offline (no agent, but editing functional)
- [ ] **REL-07**: Clear error message when API unavailable

### Observability

- [ ] **OBS-01**: All components emit structured JSON logs
- [ ] **OBS-02**: Logs include correlation IDs for tracing requests
- [ ] **OBS-03**: Development mode has verbose logging
- [ ] **OBS-04**: Production mode has minimal logging (errors + key events)
- [ ] **OBS-05**: Logs written to external files (not just console)
- [ ] **OBS-06**: Log files rotate to prevent disk fill
- [ ] **OBS-07**: Errors include full context (stack, state, inputs)

### Build Philosophy (Cross-Cutting)

- [ ] **BLD-01**: Each phase produces a runnable, verifiable artifact
- [ ] **BLD-02**: Test suite exists for each major component
- [ ] **BLD-03**: Tests run in CI on every commit
- [ ] **BLD-04**: Tests cover happy path and error cases
- [ ] **BLD-05**: Integration tests verify component interactions
- [ ] **BLD-06**: Human-verifiable checkpoint at each phase boundary

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Enhanced Editor

- **EDIT-V2-01**: LSP support for Python
- **EDIT-V2-02**: LSP support for Rust
- **EDIT-V2-03**: LSP support for Go
- **EDIT-V2-04**: Multiple terminal tabs

### Enhanced Telegram

- **TG-V2-01**: Start new tasks from Telegram
- **TG-V2-02**: Switch projects from Telegram
- **TG-V2-03**: Full chat from Telegram (not just checkpoints)
- **TG-V2-04**: Send files via Telegram

### Enhanced Registry

- **REG-V2-01**: Run multiple projects in parallel (simultaneous agents)
- **REG-V2-02**: Aggregate view of all project progress

### Enhanced Git

- **GIT-V2-01**: Branch management from UI
- **GIT-V2-02**: Merge/rebase operations from UI

### Enhanced Memory

- **MEM-V2-01**: Memory visualization (graph of relationships)
- **MEM-V2-02**: Explicit memory tools (store, search, forget)
- **MEM-V2-03**: Cross-device sync (optional, encrypted)

### Extensions

- **EXT-V2-01**: Basic plugin system for custom tools
- **EXT-V2-02**: Plugin discovery/installation UI

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Light mode | Dark mode only - doubles theme maintenance, dilutes focus |
| Multi-user collaboration | Solo developer tool, adds massive complexity |
| Built-in browser | Bloat, security risk, maintenance burden |
| Local LLM support | Complexity, performance issues, support burden for v1 |
| Custom language servers | Maintenance burden, existing LSPs work |
| Built-in debugger | Complex, language-specific, use terminal instead |
| Extension marketplace | Requires hosting, moderation - point to npm/GitHub |
| Mobile app | Different UX paradigm - Telegram provides mobile access |
| Project templates | Let AI generate structure based on description |
| Snippet library | Solved by AI, redundant |
| Activity tracking/analytics | Privacy concerns, no telemetry beyond crash reports |
| Team features | Solo developer tool |
| Auto-update for v1 | Notify + manual install is sufficient |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FNDN-* | Phase 1 | Pending |
| AGNT-* | Phase 2 | Pending |
| EDIT-* | Phase 3 | Pending |
| TERM-* | Phase 3 | Pending |
| GSD-* | Phase 4 | Pending |
| DASH-* | Phase 4 | Pending |
| MEM-* | Phase 5 | Pending |
| REG-* | Phase 6 | Pending |
| TG-* | Phase 7 | Pending |
| GIT-* | Phase 4 | Pending |
| SET-* | Phase 2 | Pending |
| REL-* | Phase 8 | Pending |
| OBS-* | Phase 1 | Pending |
| BLD-* | All Phases | Pending |

**Coverage:**
- v1 requirements: 78 total
- Mapped to phases: 78
- Unmapped: 0 ✓

---
*Requirements defined: 2026-01-31*
*Last updated: 2026-01-31 after initial definition*
