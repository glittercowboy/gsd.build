# GSD IDE

## What This Is

A chat-centric Electron IDE for solo developers that embeds the GSD methodology, Pi coding agent, and infinite memory system. Users build complete applications through structured GSD phases while the agent accumulates knowledge over time, getting smarter with every project. Bidirectional Telegram integration allows asynchronous workflows - the IDE pings you when it needs you, and you can respond from anywhere.

## Core Value

**The GSD flow works end-to-end.** A user can take a project from idea to shipped application using GSD phases, with the agent executing autonomously and checkpointing when human input is needed.

## Requirements

### Validated

(None yet - ship to validate)

### Active

#### Core Architecture

- [ ] Electron app runs on macOS, Windows, and Linux
- [ ] Pi coding agent embedded as runtime (not external service)
- [ ] OpenClaw gateway bundled for Telegram message routing
- [ ] Monaco Editor integrated with full editing capabilities
- [ ] Infinite memory system with all three layers (Identity, Global Knowledge, Project Memory)

#### GSD Integration

- [ ] GSD is the primary methodology - not optional, not hidden
- [ ] Prominent dashboard showing roadmap, current phase, progress
- [ ] All GSD commands available through UI
- [ ] Agent executes phases autonomously with checkpoint-based interrupts
- [ ] GSD state persists across sessions

#### GSD Registry

- [ ] Dashboard showing ALL GSD projects on the machine
- [ ] Auto-discover projects by scanning for .planning/ folders with config.json/ROADMAP.md
- [ ] Scan user's home directory (~/Developer, ~/Projects, etc.)
- [ ] Display project name, current phase, completion percentage
- [ ] Quick-switch between projects
- [ ] Run multiple projects in parallel with separate agents
- [ ] Visual indicator for projects with pending checkpoints

#### Memory System

- [ ] Layer 0 (Identity): SOUL.md, USER.md, AGENTS.md - agent personality and user preferences
- [ ] Layer 1 (Global Knowledge): Research, debugging patterns, tool preferences across all projects
- [ ] Layer 2 (Project Memory): This codebase's patterns, decisions, file relationships
- [ ] LanceDB for vector/semantic search
- [ ] Kuzu for graph relationships (entity connections, dependencies)
- [ ] SQLite (better-sqlite3) for key-value facts and metadata
- [ ] Memory improves over time - less web searches, learned patterns resurface
- [ ] Memory query latency < 100ms

#### Telegram Integration

- [ ] Single bot identity for all projects (context in messages)
- [ ] IDE → Telegram: Checkpoint notifications, status updates, errors
- [ ] Telegram → IDE: Answer checkpoints, quick commands, full chat, switch projects
- [ ] Uses OpenClaw gateway for reliable message routing
- [ ] Full bidirectional - can initiate tasks from Telegram without opening IDE

#### Editor Capabilities

- [ ] Monaco Editor as code editing surface
- [ ] LSP integration for TypeScript/JavaScript, Python, Rust, Go
- [ ] Inline diffs showing agent changes before they're applied
- [ ] Multi-file tabs with standard IDE navigation
- [ ] Integrated terminal (output + interactive + multiple sessions)
- [ ] Terminal output appears in conversation context

#### Agent Behavior

- [ ] Auto-apply file changes (no confirmation), undo via git/history
- [ ] Full auto command execution (trust the agent)
- [ ] Retry with backoff on failures, notify if persists
- [ ] LLM usage costs visible per session/project
- [ ] Multi-provider support: Anthropic (Claude), OpenAI, Google (Gemini)

#### Git Integration

- [ ] Agent auto-commits its work
- [ ] Visual commit history and diffs in UI
- [ ] Branch management (create/switch) from UI

#### Multi-Project Support

- [ ] Multiple projects open simultaneously
- [ ] Each project can have its own active agent running in parallel
- [ ] Memory sharing: Layer 0-1 global, Layer 2 project-specific

#### UI/UX

- [ ] Chat-centric layout (conversation primary, code editor secondary)
- [ ] Dark mode only
- [ ] GSD dashboard prominent and visible
- [ ] Standard Electron app behavior (no custom native integrations for v1)

#### Onboarding

- [ ] First run: API key setup (Anthropic, OpenAI, Google)
- [ ] Then: Identity conversation to capture user preferences (builds USER.md)

#### Session Management

- [ ] Full recovery on crash/close (conversation, state, everything)
- [ ] Degraded mode when offline (editor works, agent features disabled)

#### Updates & Extensions

- [ ] Notify of updates, user triggers install manually
- [ ] Basic plugin system for extending with custom tools/commands

#### Observability (Development Priority)

- [ ] Structured JSON logging throughout codebase
- [ ] Verbose logging in development, minimal in production
- [ ] Logs to external files (view outside IDE)
- [ ] TDD approach - tests surface issues
- [ ] Errors include full context so AI can diagnose from logs alone
- [ ] Build for AI-debuggability: I should never have to describe what's wrong

### Out of Scope

- Light mode - dark mode only for v1
- Local/offline LLM models - requires API access
- Native OS integrations (menubar, global hotkeys, system notifications) - standard Electron for v1
- Full VS Code-style extension API - basic plugin system only
- E2E tests - unit and integration tests for v1
- Built-in log viewer - logs to external files
- Auto-update - notify + manual install

## Context

### Reference Repositories

The following repos in `source-repos/` inform the architecture:

| Repo              | Purpose                                 |
| ----------------- | --------------------------------------- |
| `electron/`       | Electron framework reference            |
| `pi-mono/`        | Pi coding agent - embedded as runtime   |
| `monaco-editor/`  | Code editor integration                 |
| `kuzu/`           | Graph database for entity relationships |
| `lancedb/`        | Vector database for semantic search     |
| `better-sqlite3/` | Key-value storage                       |
| `get-shit-done/`  | GSD methodology - baked into IDE        |
| `grammY/`         | Telegram bot framework                  |
| `openclaw/`       | Gateway for message routing             |

### Infinite Memory Spec

Based on `/Users/lexchristopherson/Developer/claude-code-resources/gsd-tui/artifacts/research/2026-01-31-infinite-memory-system-spec.md`

Three-layer hierarchical memory:

1. **Layer 0 (Identity)**: `~/.agent/` - SOUL.md, USER.md, AGENTS.md - rarely changes
2. **Layer 1 (Global)**: `~/.agent/knowledge/` - research, debugging, tool preferences - changes after research/debug
3. **Layer 2 (Project)**: `[project]/.agent/` - this codebase's patterns - changes continuously

Storage per layer: Vector (LanceDB) + Graph (Kuzu) + KV (SQLite)

### Development Philosophy

- Lex doesn't read or write code - Claude Code executes everything
- Build for observability: verbose structured logging, TDD, errors self-describe
- AI should be able to diagnose issues from logs without human description
- All embedded databases - no external servers - single install

## Constraints

- **Platform**: Electron (cross-platform: macOS, Windows, Linux)
- **Runtime**: Pi agent embedded, not external service
- **Storage**: All databases embedded (LanceDB, Kuzu, SQLite) - no servers
- **Data Location**: Standard Electron app data locations per platform
- **Source Structure**: IDE is separate codebase, source-repos/ is reference only
- **Testing**: Unit + integration tests, TDD approach

## Key Decisions

| Decision                | Rationale                                                     | Outcome   |
| ----------------------- | ------------------------------------------------------------- | --------- |
| Electron over Tauri     | Pi ecosystem is Node/TypeScript, native integration simpler   | - Pending |
| Embed Pi vs external    | Single process, tighter integration, simpler deployment       | - Pending |
| Bundle OpenClaw gateway | Reliable Telegram routing without separate service            | - Pending |
| Chat-centric UI         | This is an agent-first IDE, code is secondary to conversation | - Pending |
| Full auto execution     | Trust the agent, undo via git - matches GSD philosophy        | - Pending |
| Structured JSON logs    | AI-parseable, queryable, supports automated debugging         | - Pending |
| Scan home for projects  | User shouldn't manually register - just discover              | - Pending |

---

_Last updated: 2026-01-31 after initialization_
