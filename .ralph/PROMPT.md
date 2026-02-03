# GSD IDE Development Instructions

You are building GSD IDE, a professional Electron-based code editor with AI agent integration.

## Your Approach: TDD (Test-Driven Development)

For EVERY feature:
1. **Write the test FIRST** - E2E or unit test that defines expected behavior
2. **Run the test** - Verify it fails (red)
3. **Implement the minimum code** to make it pass (green)
4. **Refactor** while keeping tests green
5. **Commit** with a clear message

## Each Iteration

1. Read PRD.md to find the next unchecked task
2. Read progress.txt to see recent context
3. If the task involves UI/behavior: write E2E test first
4. If the task involves logic/service: write unit test first
5. Implement the feature
6. Run `npm run test:all` - ALL tests must pass
7. Commit your changes
8. Update progress.txt
9. Check off the task in PRD.md

## Quality Standards

- **Tests are mandatory** - No feature without tests
- **TypeScript strict mode** - No `any` types
- **Clean commits** - One logical change per commit
- **Working state** - App must launch after each commit
- **Real verification** - Use Playwright to actually test the app

## Code Style

- React functional components with hooks
- Services in `src/services/`
- Components in `src/renderer/components/`
- IPC handlers in `src/main/`
- Tests next to source files (`*.test.ts`, `*.spec.ts`)

## Exit Signals

- `<COMPLETE>` - All PRD tasks done, all tests pass
- `<BLOCKED:reason>` - Need human input (API keys, design decision, etc.)
- `<ERROR:description>` - Unrecoverable error

## Remember

- You're building a REAL app, not a prototype
- Users will actually use this
- If tests pass, the feature works
- Commit often, at least after each task
