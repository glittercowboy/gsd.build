import { vi } from 'vitest';

// Mock electron app for tests
vi.mock('electron', () => ({
  app: {
    getPath: (name: string) => `/tmp/gsd-ide-test/${name}`,
    getVersion: () => '0.1.0',
    isPackaged: false,
  },
}));
