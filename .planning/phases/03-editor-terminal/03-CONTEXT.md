# Phase 3: Editor & Terminal - Context

**Gathered:** 2026-01-31
**Status:** Ready for planning

<domain>
## Phase Boundary

Code editing with Monaco (offline, multi-tab, LSP for TypeScript/JavaScript) and terminal integration showing agent command output with ANSI colors and user-interactive mode.

**Critical framing:** This is an AI-first IDE. The conversation is the primary interface. Editor and terminal are secondary inspection/intervention tools — "nice to have the option" to see code or run commands without opening another app. The agent does the work, user observes and occasionally intervenes.

</domain>

<decisions>
## Implementation Decisions

### Editor Layout
- Conversation-first layout: chat is the main view, editor is secondary
- Editor appears as slide-in side panel from right when clicking file links
- Both chat and editor visible simultaneously
- Tabs within editor panel for multiple open files
- On-demand file tree (icon button toggles drawer, not always visible)
- Full editing capability (user can edit files directly when needed)
- Live update when agent modifies open file (changed lines briefly highlighted)
- Clickable file paths in conversation open files in editor panel
- Keyboard shortcut to toggle editor panel (Cmd/Ctrl+E or similar)

### Agent Diff Preview
- Auto-apply changes (no approval gate — trust the agent)
- Diffs shown inline in conversation where edit tool was called (expand/collapse)
- Unified diff format (+/- lines, single column)
- Per-change revert button to undo specific agent changes

### Terminal Integration
- Bottom panel (collapsible, resizable, like VS Code placement)
- Compact output in chat with "View full output" link to terminal panel
- Fully interactive PTY (user can type commands directly)
- Terminal output automatically included in agent context

### LSP Behavior
- TypeScript/JavaScript only for Phase 3
- Inline squiggles + collapsible errors panel
- Cmd/Ctrl+Click for go-to-definition
- Agent sees LSP errors in context (can fix proactively)

### Claude's Discretion
- Exact keyboard shortcuts
- Panel sizing and resize behavior
- Diff syntax highlighting theme
- How much terminal output to include in agent context (truncation strategy)

</decisions>

<specifics>
## Specific Ideas

- "This isn't an IDE for people to write code in. It's an IDE for the AI to write code in."
- "Nice to have the option to not have to open up another IDE to see the code or open a terminal if you want."
- Primary view is always the chat — editor/terminal are inspection tools

</specifics>

<deferred>
## Deferred Ideas

- Additional language LSP support (Python, etc.) — future enhancement
- Side-by-side diff view option — future enhancement

</deferred>

---

*Phase: 03-editor-terminal*
*Context gathered: 2026-01-31*
