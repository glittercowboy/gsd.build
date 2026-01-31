# Project Research Summary

**Project:** GSD IDE
**Domain:** Chat-centric Electron IDE with embedded AI agent and infinite memory
**Researched:** 2026-01-31
**Confidence:** HIGH

## Executive Summary

GSD IDE is a chat-centric Electron IDE for solo developers that embeds the Pi coding agent, GSD methodology, and a three-layer infinite memory system. The research confirms this is technically feasible with high confidence - all core components exist as production-ready libraries in the source repositories.

The recommended stack leverages existing Pi packages (0.50.7) for the agent runtime, Monaco Editor (0.55.1) for code editing, and the specified embedded databases (LanceDB 0.24.1+, Kuzu 0.0.1+, better-sqlite3 12.6.2) for the memory system. The primary technical risks center on **native module bundling across platforms** and **memory management in long-running processes** - both well-documented with known mitigations.

The architecture follows Electron's multi-process model: main process owns global state and the Telegram gateway, renderer processes own project UI and Layer 2 memory, and utility processes isolate agent runtimes for crash safety and parallelism. This design enables the core requirement: running multiple GSD projects simultaneously with independent agents.

## Key Findings

### Recommended Stack

**Electron 33.x** with embedded Node 20.x provides the desktop runtime. Pi's packages are production-ready ESM modules that can be imported directly. All native database modules have verified prebuilds for the target platforms.

**Core technologies:**
- Electron 33.x + React 19.x + Vite 7.x — Desktop app with modern web stack
- Pi packages 0.50.7 — Agent runtime, multi-provider LLM support, tool system
- Monaco Editor 0.55.1 — VS Code's editor core with LSP support
- LanceDB + Kuzu + better-sqlite3 — Embedded databases for infinite memory

**What we get for free from Pi:**
- Session management, context compaction, tool calling
- Multi-provider support (Anthropic, OpenAI, Google)
- All coding tools (read, write, edit, bash)
- Extension and skills system

### Expected Features

**Table stakes (must have):**
- Chat interface with code editing (Monaco)
- LSP integration for TypeScript/JavaScript
- Integrated terminal, file explorer
- Git auto-commit, session persistence
- Model selection, settings UI

**Differentiators (unique value):**
- GSD methodology as primary workflow (not optional)
- Infinite memory that learns across projects
- GSD project registry (auto-discover all projects on machine)
- Telegram integration for async work
- Phase-based planning with checkpoints

**Anti-features (explicitly out of scope):**
- Light mode, multi-user collaboration, built-in browser
- Local LLM support, custom language servers
- Extension marketplace, mobile app

### Architecture Approach

Multi-process Electron architecture with clear ownership boundaries.

**Major components:**
1. **Main process** — App lifecycle, window management, Layer 0/1 memory DBs, OpenClaw gateway, GSD registry scanner
2. **Renderer processes** (one per project) — Chat UI, Monaco editor, GSD dashboard, Layer 2 memory
3. **Utility processes** (one per active project) — Pi agent runtime, tool execution, LLM streaming

**Key patterns:**
- Context isolation + preload scripts (security)
- MessagePort for direct renderer↔utility streaming (performance)
- Single database owner per layer (prevents corruption)
- Agent crash doesn't kill app (utility process isolation)

### Critical Pitfalls

**Top 5 pitfalls to address:**

1. **Native module ABI mismatch** — Use `@electron/rebuild` after every npm install, test packaged app on all platforms
2. **IPC listener memory leaks** — Remove listeners on window close, track listener counts, monitor memory over time
3. **State recovery after crash** — Atomic writes, graceful shutdown handlers, crash reporter, WAL checkpoint on close
4. **Monaco CDN loading** — Configure local loader, bundle workers, test offline functionality
5. **Telegram rate limiting** — Message queue with throttling, batch notifications, handle 429 gracefully

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation
**Rationale:** Validate native module bundling works before building anything else. This is the highest-risk area.
**Delivers:** Electron shell, native modules verified, Monaco loading, basic IPC
**Addresses:** Core architecture, native module pitfalls
**Avoids:** Building features on broken foundation

### Phase 2: Agent Integration
**Rationale:** Core value proposition requires working agent. Embed Pi runtime in utility process.
**Delivers:** Pi agent running in utility process, basic chat UI, tool execution
**Uses:** Pi packages (pi-ai, pi-agent-core, pi-coding-agent)
**Implements:** Utility process architecture from ARCHITECTURE.md

### Phase 3: Editor & Terminal
**Rationale:** Code editing and terminal are table stakes for any IDE.
**Delivers:** Monaco editor with TypeScript LSP, integrated terminal, file explorer
**Addresses:** Monaco offline loading, web worker configuration
**Avoids:** Monaco CDN pitfall, LSP process leaks

### Phase 4: GSD Integration
**Rationale:** GSD methodology is the core differentiator - can't defer.
**Delivers:** GSD dashboard, project initialization, phase execution, roadmap visualization
**Addresses:** GSD workflow integration, checkpoint handling
**Uses:** GSD command patterns from source-repos/get-shit-done

### Phase 5: Memory System
**Rationale:** Infinite memory is second differentiator. Layer 2 (project) first, then Layer 0/1 (global).
**Delivers:** Three-layer memory with LanceDB + Kuzu + SQLite, memory injection into agent context
**Addresses:** Database file locks on Windows, crash recovery
**Implements:** Memory spec from infinite-memory-system-spec.md

### Phase 6: Project Registry
**Rationale:** Multi-project support enables true productivity gains.
**Delivers:** Auto-discover GSD projects, dashboard with all projects, quick switching
**Addresses:** Cross-platform file path handling, memory cleanup on project switch

### Phase 7: Telegram Integration
**Rationale:** Async work is third differentiator. Add after core IDE works.
**Delivers:** OpenClaw gateway embedded, checkpoint notifications, bidirectional messaging
**Addresses:** Rate limiting, long-running task handling, bot reliability
**Uses:** grammY patterns from source-repos/openclaw

### Phase 8: Multi-Project Execution
**Rationale:** Running multiple agents in parallel is advanced feature.
**Delivers:** Parallel agent execution, resource management, memory sharing
**Addresses:** IPC leaks, detached DOM cleanup, LSP process management

### Phase 9: Distribution
**Rationale:** Final phase - package for all platforms.
**Delivers:** Signed builds for macOS/Windows/Linux, auto-update, installer
**Addresses:** Code signing, notarization, architecture mismatch

### Phase Ordering Rationale

1. **Foundation first** — Native modules are highest risk, must validate early
2. **Agent before UI polish** — Core value prop must work before optimization
3. **GSD before memory** — Memory enhances GSD workflow, not the other way around
4. **Registry before Telegram** — Multi-project is more fundamental than async notification
5. **Distribution last** — Polish and package after features complete

### Research Flags

**Phases likely needing deeper research during planning:**
- **Phase 3 (Editor):** Monaco web worker configuration in Electron
- **Phase 5 (Memory):** Vector search optimization, graph query patterns for memory retrieval
- **Phase 7 (Telegram):** Message queue patterns, offline handling

**Phases with standard patterns (minimal research needed):**
- **Phase 1 (Foundation):** Well-documented Electron patterns
- **Phase 2 (Agent):** Pi packages are production-ready
- **Phase 4 (GSD):** GSD commands already exist, just need UI

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All versions verified from source repos, compatibility confirmed |
| Features | HIGH | Competitor analysis + direct source code inspection |
| Architecture | HIGH | Electron docs + Pi/OpenClaw patterns + infinite memory spec |
| Pitfalls | HIGH | Official docs + GitHub issues + technical articles |

**Overall confidence:** HIGH

### Gaps to Address

1. **Monaco LSP configuration** — Exact setup for TypeScript language server in Electron needs verification during Phase 3 planning
2. **Memory query latency** — <100ms target needs performance testing with real data volumes
3. **Parallel agent resource limits** — How many simultaneous agents before system constraints? Test during Phase 8

## Sources

### Primary (HIGH confidence)
- Source repos: electron/, pi-mono/, monaco-editor/, lancedb/, kuzu/, better-sqlite3/, grammY/, openclaw/, get-shit-done/
- Infinite memory spec: `/Users/lexchristopherson/Developer/claude-code-resources/gsd-tui/artifacts/research/2026-01-31-infinite-memory-system-spec.md`
- Electron official docs: `source-repos/electron/docs/`

### Secondary (MEDIUM confidence)
- Competitor analysis: Cursor, Windsurf, Zed (official changelogs + reviews)
- Technical articles on Electron performance, native modules, Monaco integration

### Tertiary (LOW confidence)
- Community blog posts (verified findings against official sources)

---
*Research completed: 2026-01-31*
*Ready for roadmap: yes*
