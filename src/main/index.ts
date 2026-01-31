import { app } from 'electron'
import { createMainWindow } from './window'
import { logger } from './logging/logger'
import { rotateLogsIfNeeded } from './logging/transports'

// Rotate logs at startup
rotateLogsIfNeeded()

// Placeholder for IPC handlers
function registerIpcHandlers(): void {
  // Will be populated in later plans
}

// App startup logging
const version = app.getVersion()
const platform = process.platform
const arch = process.arch

logger.info({ version, platform, arch }, 'App starting')

app.whenReady().then(() => {
  logger.info('IPC handlers registered')
  registerIpcHandlers()
  createMainWindow()
  logger.info('Window created')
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
})
