# Phase 2: Agent Integration - Context

**Gathered:** 2026-01-31
**Status:** Ready for planning

<domain>
## Phase Boundary

Embed Pi agent runtime so users can send messages and receive streaming responses, execute all Pi tools (read, write, edit, bash, grep, glob), select LLM providers, and persist conversations across app restarts. Agent crash isolation in utility process verified.

</domain>

<decisions>
## Implementation Decisions

### Conversation UI
- Use Pi web-ui package (`source-repos/pi-mono/packages/web-ui`) as the foundation
- No modifications needed — embed components as-is
- Session costs display: match Pi web-ui behavior
- Agent crash notification: error toast (non-blocking, with recovery action)

### Provider Selection
- Use Pi web-ui flow as-is (ModelSelector, ProviderKeyInput, ApiKeyPromptDialog)
- Default provider: Anthropic Claude
- Users can switch models mid-conversation (conversation continues)
- API keys stored in Electron safeStorage (OS keychain on macOS, Credential Manager on Windows)

### Tool Execution Display
- Match Pi web-ui rendering for all tools
- Auto-execute all tools except dangerous commands (rm -rf, system-critical paths)
- Tool progress and errors: match Pi web-ui behavior

### Session Persistence
- Full conversation history preserved (all messages, tool calls, results)
- Ability to resume exactly where user left off
- Session management: use Pi web-ui SessionListDialog as-is
- Clear/delete behavior: match Pi web-ui
- Storage: SQLite database (better-sqlite3) — consistent with Phase 5 Memory System

### Claude's Discretion
- Exact danger command blocklist implementation
- SQLite schema design for conversation storage
- IPC bridge details between main/renderer/utility processes

</decisions>

<specifics>
## Specific Ideas

- "It'd be amazing to have full conversation history of everything and be able to jump back in"
- Lean heavily on Pi web-ui — it's great already, minimize divergence

</specifics>

<deferred>
## Deferred Ideas

- Context window compaction / auto-flushing memory — Phase 5 (research OpenClaw approach)
- `/clear` command for context management — Phase 5
- GSD-specific message types (checkpoints, phase status) — Phase 4

</deferred>

---

*Phase: 02-agent-integration*
*Context gathered: 2026-01-31*
