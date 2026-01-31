import { ipcMain } from 'electron'
import { IPC_CHANNELS } from './channels'
import type { NativeModuleStatus, LogData } from './channels'

// Stub logger until logging plan completes
const logger = {
  info: (msg: string, meta?: object) => console.log('[INFO]', msg, meta || ''),
  warn: (msg: string, meta?: object) => console.warn('[WARN]', msg, meta || ''),
  error: (msg: string, meta?: object) => console.error('[ERROR]', msg, meta || ''),
  debug: (msg: string, meta?: object) => console.log('[DEBUG]', msg, meta || ''),
}

export function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.NATIVE_STATUS, handleNativeStatus)
  ipcMain.on(IPC_CHANNELS.LOG, handleLog)

  logger.info('IPC handlers registered')
}

export function removeIpcHandlers(): void {
  ipcMain.removeHandler(IPC_CHANNELS.NATIVE_STATUS)
  ipcMain.removeAllListeners(IPC_CHANNELS.LOG)

  logger.info('IPC handlers removed')
}

async function handleNativeStatus(): Promise<NativeModuleStatus> {
  // Stub implementation - will be populated when native modules are integrated
  return {
    sqlite: { loaded: false },
    lancedb: { loaded: false },
    kuzu: { loaded: false },
  }
}

function handleLog(_event: Electron.IpcMainEvent, data: LogData): void {
  const { level, message, meta } = data
  const logFn = logger[level as keyof typeof logger] || logger.info
  logFn(message, meta)
}
