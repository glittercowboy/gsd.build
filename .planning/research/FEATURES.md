# Feature Landscape

**Domain:** AI-powered coding IDEs for solo developers
**Researched:** 2026-01-31

## Table Stakes

Features users expect from any AI coding IDE in 2026. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Chat interface** | Core interaction model for AI-first IDE | Low | We get from Pi's TUI adapted to GUI |
| **Multi-file code editing** | AI needs to work across entire codebases | Medium | Monaco provides editor, Pi provides multi-file awareness |
| **Inline code suggestions** | Table stakes since Copilot | Medium | Monaco + AI provider integration |
| **Diff preview before apply** | Users won't trust auto-apply without preview | Low | Pi has this, adapt to GUI |
| **Syntax highlighting** | Expected in any modern editor | Low | Monaco provides out of box |
| **LSP integration** | Intellisense, go-to-definition, etc. | Medium | Monaco supports LSP, configure for common languages |
| **Integrated terminal** | Run commands without leaving IDE | Medium | Standard Electron/Node.js, display in UI |
| **Git integration** | View status, commit, branch management | Medium | Pi has auto-commit, expand with UI |
| **File explorer** | Navigate project structure | Low | Standard IDE feature, basic tree view |
| **Model selection** | Choose between providers/models | Low | Pi provides this, add GUI selector |
| **Session persistence** | Resume conversations after restart | Low | Pi's session manager handles this |
| **Multi-tab editing** | Work on multiple files simultaneously | Medium | Monaco supports, add tab UI |
| **Find/replace** | Basic text search | Low | Monaco provides |
| **Keyboard shortcuts** | Power users expect them | Low | Pi has keybindings, map to GUI |
| **Dark mode** | Developers expect dark themes | Low | Explicit requirement in PROJECT.md |

## Differentiators

Features that set GSD IDE apart. Not expected, but deliver unique value.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **GSD methodology baked in** | Structured development process prevents context rot | Medium | Commands map to UI actions, prominent dashboard |
| **Infinite memory system** | Agent gets smarter over time, learns patterns | High | 3-layer memory (Identity/Global/Project) with LanceDB+Kuzu+SQLite |
| **GSD project registry** | See ALL projects on machine, switch between them | Medium | Auto-discover .planning/ folders, dashboard view |
| **Telegram integration** | Work asynchronously from phone, IDE notifies when needed | Medium | OpenClaw gateway for routing, bidirectional messages |
| **Checkpoint-based workflow** | Agent works autonomously, interrupts only when needed | Medium | GSD executor pattern adapted to UI |
| **Phase-based planning** | Breaks projects into manageable phases | Low | GSD roadmap visualization |
| **Parallel agent execution** | Multiple tasks execute simultaneously in fresh contexts | High | GSD orchestrator pattern with subagent spawning |
| **Project memory persistence** | Every project remembers its own patterns | Medium | Layer 2 memory per project in .agent/ |
| **Full auto execution** | Trust the agent, undo via git | Low | Philosophy choice, reduces friction |
| **Context health visibility** | Show context usage, warn before degradation | Low | Pi tracks this, visualize in UI |
| **Research-driven planning** | Investigates domain before building | Medium | GSD research phase with parallel agents |

## Features We Get For Free

Capabilities inherited from source components.

### From Pi Coding Agent

| Feature | What Pi Provides | Integration Effort |
|---------|------------------|-------------------|
| **Core agent runtime** | Session management, tool calling, model registry | Low - embed as SDK |
| **Multi-provider support** | Anthropic, OpenAI, Google, Bedrock, etc. | Low - expose in settings |
| **Tool system** | Read, write, edit, bash tools | Low - already implemented |
| **Session branching** | Tree navigation, fork from any point | Medium - adapt to GUI |
| **Context compaction** | Automatic when approaching limits | Low - Pi handles internally |
| **Extension system** | TypeScript plugins for custom tools | High - expose extension API |
| **Skills system** | On-demand capability packages | Medium - UI for skill management |
| **Prompt templates** | Reusable prompts | Low - file-based system works |
| **Keyboard shortcuts** | Configurable keybindings | Medium - map to Electron accelerators |
| **Model cycling** | Ctrl+P to switch models | Low - add UI button |
| **Image support** | Paste images into chat | Low - Pi handles encoding |
| **Bash execution** | Run commands, capture output | Low - integrate with terminal UI |
| **File references** | @ to mention files | Medium - autocomplete in GUI |
| **OAuth providers** | Login to Claude Pro, ChatGPT, etc. | Medium - Pi's auth system |
| **Settings management** | Global + project settings | Low - expose in UI |

### From Monaco Editor

| Feature | What Monaco Provides | Integration Effort |
|---------|---------------------|-------------------|
| **Code editing** | Full VS Code editor core | Low - standard integration |
| **Syntax highlighting** | All major languages | Low - configure workers |
| **Diff editor** | Side-by-side or inline diffs | Low - built-in component |
| **Multi-cursor editing** | Alt+click, box selection | Low - works out of box |
| **Code folding** | Collapse/expand blocks | Low - automatic |
| **Minimap** | Code overview sidebar | Low - toggle on/off |
| **Find widget** | Search within file | Low - built-in |
| **IntelliSense** | With LSP providers | Medium - configure per language |
| **Error/warning markers** | Squiggly underlines | Medium - wire to LSP |
| **Format on save** | With formatters | Medium - configure providers |
| **Bracket matching** | Highlight matching pairs | Low - automatic |
| **Auto-indent** | Language-aware indentation | Low - automatic |
| **Word wrap** | Toggle word wrapping | Low - setting |

### From GSD

| Feature | What GSD Provides | Integration Effort |
|---------|------------------|-------------------|
| **Project initialization** | new-project flow | Medium - convert to GUI wizard |
| **Roadmap creation** | Requirements → phases | Medium - visualize in dashboard |
| **Phase discussion** | Capture implementation decisions | Low - chat-based, works as-is |
| **Research orchestration** | Parallel domain researchers | Low - spawn agents |
| **Plan creation** | XML-structured task plans | Low - display in UI |
| **Plan verification** | Checker validates plans | Low - background process |
| **Execution orchestration** | Parallel task execution | Medium - progress visualization |
| **Atomic commits** | One commit per task | Low - Pi handles git |
| **UAT verification** | User acceptance testing | Medium - guided UI workflow |
| **Milestone completion** | Archive and tag | Low - trigger from UI |
| **Quick mode** | Ad-hoc tasks without planning | Low - simplified flow |
| **Debug workflow** | Systematic debugging | Low - spawn debugger agent |
| **Todo tracking** | Capture ideas for later | Low - .planning/todos/ |
| **State management** | STATE.md persistence | Low - file-based |

### From OpenClaw Gateway

| Feature | What OpenClaw Provides | Integration Effort |
|---------|----------------------|-------------------|
| **Telegram routing** | Reliable message delivery | Medium - configure bot |
| **Multi-channel support** | Could add Discord, Slack later | High - not v1 |
| **Message queuing** | Handle offline/async | Low - gateway handles |
| **Provider abstraction** | Swap messaging platforms | High - not v1 |

### From grammY

| Feature | What grammY Provides | Integration Effort |
|---------|---------------------|-------------------|
| **Bot framework** | Telegram bot API wrapper | Low - standard setup |
| **Middleware system** | Message processing pipeline | Low - for command routing |
| **Inline keyboards** | Interactive Telegram UI | Medium - for checkpoint responses |
| **Long polling** | Reliable message reception | Low - automatic |
| **File handling** | Send/receive files via Telegram | High - nice-to-have, not v1 |

## Anti-Features

Features to explicitly NOT build. Common mistakes in this domain.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| **Built-in browser** | Bloat, security risk, maintenance burden | Open external browser for preview |
| **Custom git UI** | VS Code already did this well, complexity high | Basic operations only: status, commit, branch switcher |
| **Extension marketplace** | Requires hosting, moderation, discovery UI | Point to npm, GitHub for Pi packages |
| **Light mode** | Doubles theme maintenance, dilutes focus | Dark mode only (PROJECT.md requirement) |
| **Multi-user collaboration** | Solo developer tool, adds massive complexity | Single-user only, Telegram for async collaboration |
| **Built-in deployment** | Too many platforms, maintenance nightmare | Use terminal + scripts, or build as extension |
| **AI model training** | Out of scope, requires infrastructure | Use hosted providers only |
| **Local LLM support** | Complexity, performance issues, support burden | API-based models only for v1 |
| **Custom language servers** | Maintenance burden, reinventing wheel | Use existing LSP servers |
| **Built-in debugger** | Complex, language-specific, high maintenance | Use terminal + language-specific debuggers |
| **Database GUI** | Scope creep, use existing tools | Terminal access to SQLite/Kuzu/LanceDB |
| **Project templates** | Opinionated, maintenance burden | Let AI generate structure based on description |
| **Snippet library** | Solved by AI, redundant | AI generates code on demand |
| **Integrated documentation browser** | Opens can of worms, maintenance | Link to external docs, AI can fetch |
| **Custom task runner** | Reinventing npm scripts, Makefile, etc. | Use terminal for task execution |
| **Built-in package manager UI** | npm/pip/cargo CLIs work fine | Terminal + AI assistance |
| **Activity tracking/analytics** | Privacy concerns, complexity | Local-only, no telemetry (except errors) |
| **Team features (comments, reviews)** | Solo developer tool | Not in scope |
| **Mobile app** | Massive scope, different UX paradigm | Telegram integration provides mobile access |

## Feature Dependencies

```
Project Creation
├── GSD new-project → Roadmap
├── Roadmap → Phases
└── Phases → Plans

Chat Interaction
├── Monaco Editor → Code Display
├── Pi Agent → LLM Interaction
└── Terminal → Command Execution

Memory System
├── Layer 0 (Identity) → Layer 1 (Global)
├── Layer 1 (Global) → Layer 2 (Project)
└── All Layers → LanceDB + Kuzu + SQLite

Telegram Integration
├── OpenClaw Gateway → Message Routing
├── grammY → Bot Framework
└── Single Bot → All Projects (context in messages)

GSD Workflow
├── Discuss Phase → Research
├── Research → Planning
├── Planning → Plan Verification
├── Plan Verification → Execution
├── Execution → Auto-commit
└── Execution → Verification

Git Integration
├── Auto-commit → Git History
├── Git History → Undo/Revert
└── Branch Management → Multiple Lines of Work
```

## MVP Recommendation

For MVP (v1), prioritize in order:

### Critical Path (Must Have)
1. **Chat interface** - Core interaction model
2. **Monaco editor integration** - Code viewing/editing
3. **Pi agent embedded** - AI runtime
4. **File explorer** - Basic navigation
5. **Integrated terminal** - Command execution
6. **Git auto-commit** - Atomic task commits
7. **Session persistence** - Resume after restart
8. **GSD project initialization** - new-project flow
9. **GSD roadmap dashboard** - Prominent, always visible
10. **Phase execution** - Plan → Execute → Verify
11. **Model selection UI** - Switch providers/models
12. **Settings UI** - API keys, preferences

### High Value (Strong MVP)
13. **GSD project registry** - Discover all projects
14. **Diff preview** - Before applying changes
15. **Telegram integration** - Async notifications
16. **Basic memory system** - Layer 0 + 2 (defer Layer 1)
17. **LSP for TypeScript/JavaScript** - Most common for solo devs
18. **Context health indicator** - Prevent degradation
19. **Quick mode** - Ad-hoc tasks

### Defer to Post-MVP
- **Extension system UI** - Pi extensions work via files, GUI discovery later
- **Skill management UI** - File-based works, GUI browser nice-to-have
- **Layer 1 memory** - Global knowledge, valuable but not critical
- **Session branching UI** - Pi has /tree, GUI visualization later
- **Multi-project parallel execution** - Complex, defer
- **Advanced LSP** - Python, Rust, Go support
- **Telegram bidirectional** - Start with notifications only, add replies later
- **Research visualization** - Text-based works, UI polish later
- **Advanced git UI** - Branches, diffs, history browser
- **Keybinding customization UI** - File-based works

## Feature Sizing

Rough complexity estimates for development:

| Complexity | Feature Count | Examples |
|------------|---------------|----------|
| **Low** (1-3 days) | 15 | Dark mode, file explorer, terminal display, settings UI |
| **Medium** (1-2 weeks) | 12 | Monaco integration, GSD dashboard, Telegram integration, LSP setup |
| **High** (3-6 weeks) | 5 | Infinite memory system, parallel agent execution, session branching UI |

**Total estimated effort:** 16-24 weeks for full MVP with all "Critical Path" + "High Value" features.

## Competitive Analysis

How GSD IDE compares to competitors:

| Feature | Cursor | Windsurf | Zed | GSD IDE |
|---------|--------|----------|-----|---------|
| **Chat-centric UI** | Secondary | Secondary | Secondary | **Primary** |
| **Autonomous execution** | Shadow workspace | Cascade agent | Agent panel | **GSD phases** |
| **Memory system** | Basic context | Persistent memory | Basic | **3-layer infinite** |
| **Multi-project** | Workspaces | Workspaces | Workspaces | **Auto-discovery registry** |
| **Async/mobile** | Web/mobile apps | Web UI | No | **Telegram integration** |
| **Structured workflow** | Ad-hoc | Ad-hoc | Ad-hoc | **GSD methodology** |
| **Phase-based planning** | Plan mode (recent) | No | No | **Built-in core feature** |
| **Git auto-commit** | Manual | Manual | Manual | **Automatic per task** |
| **Terminal execution** | Yes | Yes | Yes | Yes |
| **LSP support** | Full | Full | Full | Partial (TS/JS priority) |
| **Extensions** | Yes | Limited | MCP-first | Pi packages |
| **Price** | $20/month | Varies | Free + Pro | **Free (bring own API)** |

**Unique value proposition:** GSD IDE is the only AI coding IDE that:
1. Makes GSD methodology the primary workflow (not optional)
2. Provides infinite memory that learns across all projects
3. Enables true async work via Telegram
4. Auto-discovers and manages all GSD projects on machine
5. Treats chat as primary interface, code editor as secondary

## Sources

**Competitor Research:**
- [Cursor AI Review 2026](https://www.nxcode.io/resources/news/cursor-review-2026) - LOW confidence (blog post)
- [Cursor Changelog](https://cursor.com/changelog) - MEDIUM confidence (official)
- [Windsurf Review 2026](https://www.secondtalent.com/resources/windsurf-review/) - LOW confidence (blog post)
- [Windsurf Editor Changelog](https://windsurf.com/changelog) - MEDIUM confidence (official)
- [Zed AI 2026 Analysis](https://www.builder.io/blog/zed-ai-2026) - MEDIUM confidence (detailed review)
- [Best AI Code Editors 2026](https://playcode.io/blog/best-ai-code-editors-2026) - LOW confidence (roundup)
- [AI Tools for Developers 2026](https://www.cortex.io/post/the-engineering-leaders-guide-to-ai-tools-for-developers-in-2026) - MEDIUM confidence (industry analysis)

**Source Code Analysis:**
- Pi mono repository - HIGH confidence (direct code inspection)
- GSD repository - HIGH confidence (direct code inspection)
- Monaco Editor repository - HIGH confidence (direct code inspection)
- OpenClaw repository - HIGH confidence (direct code inspection)
- grammY repository - HIGH confidence (documented framework)

**Key Insights:**
- Table stakes determined by competitor analysis + developer expectations
- Differentiators identified from GSD methodology + infinite memory spec
- Free features catalogued from direct source code inspection
- Anti-features identified from complexity analysis + solo developer focus
- MVP prioritization based on core value prop: "GSD flow works end-to-end"
