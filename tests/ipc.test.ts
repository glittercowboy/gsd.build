import { describe, it, expect } from 'vitest';
import { IPC_CHANNELS } from '../src/shared/ipc-channels';

describe('IPC Channels', () => {
  it('defines required channels', () => {
    expect(IPC_CHANNELS.NATIVE_STATUS).toBe('native:status');
    expect(IPC_CHANNELS.LOG).toBe('log');
    expect(IPC_CHANNELS.APP_READY).toBe('app:ready');
  });
});
