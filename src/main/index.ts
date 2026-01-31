import { app } from 'electron'
import { createMainWindow } from './window'
import { logger } from './logging/logger'
import { rotateLogsIfNeeded } from './logging/transports'
import { registerIpcHandlers, removeIpcHandlers } from './ipc/handlers'
import { spawnUtilityProcess, terminateUtilityProcess } from './utility/spawn'

// Rotate logs at startup
rotateLogsIfNeeded()

// App startup logging
const version = app.getVersion()
const platform = process.platform
const arch = process.arch

logger.info({ version, platform, arch }, 'App starting')

app.whenReady().then(() => {
  // Register IPC handlers BEFORE creating window
  registerIpcHandlers()
  logger.info('IPC handlers registered')

  createMainWindow()
  logger.info('Window created')

  // Spawn utility process after window created
  spawnUtilityProcess()

  logger.info('App ready')
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    logger.info('All windows closed, quitting app')
    app.quit()
  }
})

app.on('activate', () => {
  logger.info('App activated, creating window')
  createMainWindow()
})

app.on('before-quit', () => {
  logger.info('App quitting')
  terminateUtilityProcess()
  removeIpcHandlers()
})
