import { app } from 'electron'
import { createMainWindow } from './window'

// Placeholder for Plan 02 (logging)
function rotateLogsIfNeeded(): void {
  // Will be implemented in logging plan
}

// Placeholder for IPC handlers
function registerIpcHandlers(): void {
  // Will be populated in later plans
}

// Initialize app
console.log('GSD IDE starting...')

app.whenReady().then(() => {
  rotateLogsIfNeeded()
  registerIpcHandlers()
  createMainWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  createMainWindow()
})
