# GSD IDE - Build & Test Commands

## Setup
```bash
npm install
npx playwright install  # Install browser binaries for E2E
```

## Development
```bash
npm run dev          # Start Electron in dev mode with hot reload
```

## Build
```bash
npm run build        # Build for production
npm run package      # Package as macOS app
```

## Testing (TDD - run these frequently!)
```bash
npm test             # Run Vitest unit tests
npm run test:watch   # Watch mode for TDD
npm run test:e2e     # Run Playwright E2E tests
npm run test:all     # Run all tests
```

## Lint & Format
```bash
npm run lint         # ESLint
npm run format       # Prettier
npm run check        # Both
```

## TDD Workflow
1. Write failing test first
2. Implement minimum code to pass
3. Refactor while keeping tests green
4. Commit

## Notes
- Always run `npm run test:all` before committing
- E2E tests use Playwright - they launch the actual app
- Keep tests fast - mock external services (Pi Mono API)
- Use `npm run test:watch` during active development
