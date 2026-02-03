# GSD IDE - Professional AI-Powered Code Editor

## Overview
A cross-platform Electron IDE with Monaco editor, Pi Mono coding agent integration, and infinite memory that remembers everything about the user's coding preferences and history.

## Tech Stack
- **Runtime**: Electron 33+ (Node 20)
- **Editor**: Monaco Editor (VS Code's editor)
- **Agent**: Pi Mono (@mariozechner/pi-coding-agent)
- **Memory**: Mem0 (open source) with ChromaDB for vectors
- **UI**: React 18 + TailwindCSS
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Build**: Vite + electron-builder

## Design
- Dark mode with textured background (dust speckle effect, not flat)
- Three-panel layout: File Tree | Editor | Agent Chat
- Bottom panel: Git status, terminal output
- Minimal chrome, maximum editor space

---

## Phase 1: Project Foundation (TDD Setup)

- [x] Initialize Electron + Vite + React + TypeScript project (already exists)
- [ ] Set up TailwindCSS with custom dark theme (textured background)
- [x] Install and configure Vitest for unit tests (already exists)
- [x] Install and configure Playwright for E2E tests (just installed)
- [x] Create basic Electron main process with window creation (exists in src/main)
- [ ] Create React renderer entry point with basic shell UI
- [ ] Write E2E test: app launches and shows window
- [ ] Verify all tests pass

## Phase 2: Monaco Editor Core

- [ ] Install Monaco Editor (@monaco-editor/react)
- [ ] Create EditorPanel component with Monaco instance
- [ ] Implement multi-tab support (open multiple files)
- [ ] Add syntax highlighting for common languages (JS, TS, Python, Rust, Go, JSON, MD)
- [ ] Implement editor settings (font size, tab size, word wrap)
- [ ] Write unit tests for editor state management
- [ ] Write E2E test: can type in editor and see changes
- [ ] Verify all tests pass

## Phase 3: File System Panel

- [ ] Create FileTree component with recursive folder display
- [ ] Implement file system reading via Electron IPC
- [ ] Add folder open dialog (Open Folder... menu)
- [ ] Implement click-to-open file in editor
- [ ] Add file icons based on extension
- [ ] Implement create new file/folder
- [ ] Implement rename file/folder
- [ ] Implement delete file/folder (to trash)
- [ ] Write E2E test: can browse and open files
- [ ] Verify all tests pass

## Phase 4: Git Integration Panel

- [ ] Install simple-git for Git operations
- [ ] Create GitPanel component (bottom section)
- [ ] Display current branch name
- [ ] Show changed files list (staged/unstaged)
- [ ] Implement git status refresh
- [ ] Implement stage/unstage file
- [ ] Implement commit with message input
- [ ] Show recent commit history (last 20)
- [ ] Implement diff view for changed files
- [ ] Write E2E test: can stage and commit files
- [ ] Verify all tests pass

## Phase 5: Pi Mono Agent Integration

- [ ] Install @mariozechner/pi-ai and @mariozechner/pi-agent-core
- [ ] Create AgentPanel component (right sidebar chat UI)
- [ ] Implement API key configuration (first-run setup)
- [ ] Store API keys securely (electron-store with encryption)
- [ ] Create agent service with Pi Mono initialization
- [ ] Implement chat message streaming display
- [ ] Add context injection (current file, selection, project structure)
- [ ] Implement "Apply to Editor" for code suggestions
- [ ] Add conversation history display
- [ ] Write E2E test: can send message and receive response (mocked)
- [ ] Verify all tests pass

## Phase 6: Infinite Memory System

- [ ] Install mem0 and chromadb packages
- [ ] Create MemoryService class for Mem0 integration
- [ ] Initialize local ChromaDB instance for vector storage
- [ ] Implement memory storage for conversations
- [ ] Implement memory storage for coding preferences
- [ ] Implement memory storage for project context
- [ ] Add memory search for relevant context injection
- [ ] Create memory viewer panel (what the IDE remembers)
- [ ] Implement memory export/import
- [ ] Write unit tests for memory service
- [ ] Verify all tests pass

## Phase 7: UI Polish & Texture

- [ ] Create custom dark theme with CSS texture overlay
- [ ] Implement dust speckle background effect (subtle noise texture)
- [ ] Add smooth panel resizing with drag handles
- [ ] Implement keyboard shortcuts (Cmd+P file picker, Cmd+S save, etc.)
- [ ] Add loading states and skeleton screens
- [ ] Implement error toasts and notifications
- [ ] Add app menu bar (File, Edit, View, Help)
- [ ] Create About dialog with version info
- [ ] Write E2E test: keyboard shortcuts work
- [ ] Verify all tests pass

## Phase 8: First Run Experience

- [ ] Create welcome/onboarding screen
- [ ] Implement API key setup wizard
- [ ] Add "Open Folder" prominent CTA
- [ ] Create sample project option for demo
- [ ] Implement settings persistence
- [ ] Add theme customization (texture intensity)
- [ ] Write E2E test: first run flow complete
- [ ] Verify all tests pass

## Phase 9: Build & Package

- [ ] Configure electron-builder for macOS
- [ ] Set up code signing (if certs available, skip otherwise)
- [ ] Create app icon (GSD branding)
- [ ] Configure auto-updater foundation
- [ ] Build DMG installer
- [ ] Test installation on clean system
- [ ] Document build process in README
- [ ] Verify packaged app works

## Phase 10: Integration & Hardening

- [ ] Full integration test suite
- [ ] Error boundary components for crash recovery
- [ ] Implement auto-save
- [ ] Add crash reporting foundation
- [ ] Performance profiling and optimization
- [ ] Memory leak detection and fixes
- [ ] Final E2E test suite run
- [ ] All tests green

---

## Post-PRD: Continuous Improvement

After all phases complete, continue improving:
- Performance optimizations
- UI micro-interactions and polish
- Additional language support
- More Git features (branches, merge, stash)
- Plugin system foundation
- Memory intelligence improvements

Commit regularly. Each improvement should be a clean commit.

---

## Constraints

- macOS primary target (arm64 + x64)
- Node 20+ required
- Must work offline (except LLM calls)
- No telemetry or tracking
- All data stored locally
