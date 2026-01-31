# Roadmap: GSD IDE

## Overview

GSD IDE is built in 9 phases from foundation to distribution. Each phase produces a runnable, verifiable deliverable that adds coherent capability. Phase 1 validates native module bundling (highest risk), Phase 2 embeds the Pi agent (core value), Phases 3-4 add editing and GSD methodology (table stakes + differentiator), Phase 5 implements infinite memory (second differentiator), Phase 6 enables multi-project discovery, Phase 7 adds async Telegram integration (third differentiator), Phase 8 enables parallel execution, and Phase 9 packages for all platforms.

## Phases

- [x] **Phase 1: Foundation** - Electron shell with native modules verified
- [ ] **Phase 2: Agent Integration** - Pi agent runtime embedded and functional
- [ ] **Phase 3: Editor & Terminal** - Code editing and terminal capabilities
- [ ] **Phase 4: GSD Integration** - GSD methodology as primary workflow
- [ ] **Phase 5: Memory System** - Three-layer infinite memory operational
- [ ] **Phase 6: Project Registry** - Auto-discover and switch between GSD projects
- [ ] **Phase 7: Telegram Integration** - Async notifications and bidirectional messaging
- [ ] **Phase 8: Recovery & Reliability** - Crash recovery and offline mode
- [ ] **Phase 9: Distribution** - Package and sign for all platforms

## Phase Details

### Phase 1: Foundation
**Goal**: Electron app launches on all platforms with native modules verified
**Depends on**: Nothing (first phase)
**Requirements**: FNDN-01, FNDN-02, FNDN-03, FNDN-04, FNDN-05, FNDN-06, FNDN-07, OBS-01, OBS-02, OBS-03, OBS-04, OBS-05, OBS-06, OBS-07, BLD-01, BLD-02, BLD-03, BLD-04, BLD-05, BLD-06
**Success Criteria** (what must be TRUE):
  1. App launches on macOS (Intel + Apple Silicon) without errors
  2. App launches on Windows (x64 + ARM64) without errors
  3. App launches on Linux (x64 + ARM64) without errors
  4. Native modules (LanceDB, Kuzu, better-sqlite3) load successfully in packaged app
  5. IPC communication between main/renderer/utility processes works
  6. Structured JSON logs written to external files
  7. Test suite runs on all platforms in CI
**Plans**: 6 plans

Plans:
- [x] 01-01-PLAN.md — Project scaffolding with electron-vite and basic Electron shell
- [x] 01-02-PLAN.md — Structured logging with pino (file output, correlation IDs)
- [x] 01-03-PLAN.md — IPC infrastructure and utility process stub
- [x] 01-04-PLAN.md — Native module installation and verification
- [x] 01-05-PLAN.md — Test suite (vitest) and CI pipeline (GitHub Actions)
- [x] 01-06-PLAN.md — Packaging with electron-builder and verification checkpoint

### Phase 2: Agent Integration
**Goal**: Pi agent runtime embedded and responds to user messages
**Depends on**: Phase 1
**Requirements**: AGNT-01, AGNT-02, AGNT-03, AGNT-04, AGNT-05, AGNT-06, AGNT-07, AGNT-08, SET-01, SET-02, SET-03, SET-04, SET-05, SET-06
**Success Criteria** (what must be TRUE):
  1. User can send message to agent and receive streaming response
  2. Agent can execute all Pi tools (read, write, edit, bash, grep, glob)
  3. User can select LLM provider (Anthropic, OpenAI, Google) and model
  4. Conversation persists after app restart
  5. Agent crash doesn't crash entire app (utility process isolation verified)
  6. API keys configured during first-run onboarding
  7. Session costs displayed in UI
**Plans**: TBD

Plans:
- [ ] TBD

### Phase 3: Editor & Terminal
**Goal**: User can edit code and run commands in integrated environment
**Depends on**: Phase 2
**Requirements**: EDIT-01, EDIT-02, EDIT-03, EDIT-04, EDIT-05, EDIT-06, EDIT-07, EDIT-08, TERM-01, TERM-02, TERM-03, TERM-04
**Success Criteria** (what must be TRUE):
  1. Monaco editor loads offline (no CDN dependencies)
  2. User can open multiple files in tabs with syntax highlighting
  3. LSP provides autocomplete, go-to-definition, and errors for TypeScript/JavaScript
  4. Inline diff view shows agent file changes before they're applied
  5. Terminal displays agent command output with colors (ANSI codes)
  6. User can type commands in interactive terminal
  7. Terminal output appears in conversation context
**Plans**: TBD

Plans:
- [ ] TBD

### Phase 4: GSD Integration
**Goal**: User can execute complete GSD flow from idea to shipped application
**Depends on**: Phase 3
**Requirements**: GSD-01, GSD-02, GSD-03, GSD-04, GSD-05, GSD-06, GSD-07, GSD-08, GSD-09, GSD-10, GSD-11, DASH-01, DASH-02, DASH-03, DASH-04, DASH-05, GIT-01, GIT-02, GIT-03, GIT-04
**Success Criteria** (what must be TRUE):
  1. User can initialize new GSD project via questioning flow
  2. GSD research phase runs with parallel researcher agents
  3. GSD generates requirements and roadmap from user input
  4. User can plan a phase (research -> plan -> check)
  5. User can execute a phase with parallel task execution
  6. Agent pauses at checkpoints and waits for user response
  7. Dashboard shows roadmap, current phase, and progress visually
  8. Agent auto-commits after each completed task with context in message
  9. User can view commit history and diffs in UI
**Plans**: TBD

Plans:
- [ ] TBD

### Phase 5: Memory System
**Goal**: Three-layer infinite memory learns across projects and improves over time
**Depends on**: Phase 4
**Requirements**: MEM-01, MEM-02, MEM-03, MEM-04, MEM-05, MEM-06, MEM-07, MEM-08, MEM-09, MEM-10
**Success Criteria** (what must be TRUE):
  1. Layer 0 (Identity) database stores SOUL.md, USER.md, AGENTS.md content
  2. Layer 1 (Global Knowledge) stores research findings and debugging patterns across projects
  3. Layer 2 (Project Memory) stores codebase patterns and decisions for current project
  4. Memory query latency < 100ms
  5. Relevant memories auto-injected into agent context before each response
  6. User can view what memories were injected
  7. Memory databases recover gracefully from unclean shutdown
**Plans**: TBD

Plans:
- [ ] TBD

### Phase 6: Project Registry
**Goal**: User can discover, view, and switch between all GSD projects on machine
**Depends on**: Phase 5
**Requirements**: REG-01, REG-02, REG-03, REG-04, REG-05
**Success Criteria** (what must be TRUE):
  1. IDE scans home directory and discovers all GSD projects automatically
  2. Registry dashboard shows list of all projects with name, phase, and progress
  3. User can switch between projects from registry
  4. Switching projects opens new window with that project's context
  5. Layer 0/1 memory shared across projects, Layer 2 project-specific
**Plans**: TBD

Plans:
- [ ] TBD

### Phase 7: Telegram Integration
**Goal**: User receives async notifications and can interact with agent from Telegram
**Depends on**: Phase 6
**Requirements**: TG-01, TG-02, TG-03, TG-04, TG-05, TG-06, TG-07
**Success Criteria** (what must be TRUE):
  1. IDE sends Telegram notification when checkpoint reached
  2. IDE sends notification when phase completes
  3. IDE sends notification when error occurs
  4. User can respond to checkpoint from Telegram
  5. Telegram response routes to correct project/agent
  6. Message queue handles rate limiting without 429 errors
  7. Bot reconnects automatically after network failure
**Plans**: TBD

Plans:
- [ ] TBD

### Phase 8: Recovery & Reliability
**Goal**: App recovers from crashes and works offline
**Depends on**: Phase 7
**Requirements**: REL-01, REL-02, REL-03, REL-04, REL-05, REL-06, REL-07
**Success Criteria** (what must be TRUE):
  1. App recovers conversation state after crash
  2. App recovers GSD state (.planning/ directory) after crash
  3. App recovers open files and editor state after crash
  4. Crash reporter collects dumps and uploads on next launch (with consent)
  5. Editor works offline (no agent, but file editing functional)
  6. Clear error message displayed when API unavailable
**Plans**: TBD

Plans:
- [ ] TBD

### Phase 9: Distribution
**Goal**: Signed, packaged builds available for macOS, Windows, and Linux
**Depends on**: Phase 8
**Requirements**: FNDN-01, FNDN-02, FNDN-03 (verified in packaged builds)
**Success Criteria** (what must be TRUE):
  1. Signed .dmg installer works on macOS (Intel + Apple Silicon)
  2. Signed .exe installer works on Windows (x64 + ARM64)
  3. AppImage or .deb packages work on Linux (x64 + ARM64)
  4. App passes notarization on macOS
  5. Update notification appears when new version available
  6. User can manually download and install updates
**Plans**: TBD

Plans:
- [ ] TBD

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 6/6 | ✓ Complete | 2026-01-31 |
| 2. Agent Integration | 0/TBD | Not started | - |
| 3. Editor & Terminal | 0/TBD | Not started | - |
| 4. GSD Integration | 0/TBD | Not started | - |
| 5. Memory System | 0/TBD | Not started | - |
| 6. Project Registry | 0/TBD | Not started | - |
| 7. Telegram Integration | 0/TBD | Not started | - |
| 8. Recovery & Reliability | 0/TBD | Not started | - |
| 9. Distribution | 0/TBD | Not started | - |
