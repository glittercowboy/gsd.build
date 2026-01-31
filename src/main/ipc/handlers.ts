import { ipcMain } from 'electron'
import { IPC_CHANNELS } from './channels'
import type { NativeModuleStatus, LogData } from './channels'
import { logger } from '../logging/logger'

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

  // Map level to logger method
  switch (level) {
    case 'debug':
      logger.debug(meta || {}, message)
      break
    case 'info':
      logger.info(meta || {}, message)
      break
    case 'warn':
      logger.warn(meta || {}, message)
      break
    case 'error':
      logger.error(meta || {}, message)
      break
    default:
      logger.info(meta || {}, message)
  }
}
