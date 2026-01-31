import { contextBridge, ipcRenderer } from 'electron'
import type { ElectronAPI } from './types'
import { IPC_CHANNELS } from '../shared/ipc-channels'

const api: ElectronAPI = {
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    node: process.versions.node,
    chrome: process.versions.chrome
  },

  log: (level: string, message: string, meta?: object) => {
    // Validate level for security
    const validLevels = ['debug', 'info', 'warn', 'error']
    if (!validLevels.includes(level)) {
      throw new Error(`Invalid log level: ${level}`)
    }
    ipcRenderer.send(IPC_CHANNELS.LOG, { level, message, meta })
  },

  getNativeModuleStatus: () => {
    return ipcRenderer.invoke(IPC_CHANNELS.NATIVE_STATUS)
  },

  onAppReady: (callback: () => void) => {
    const handler = () => callback()
    ipcRenderer.on(IPC_CHANNELS.APP_READY, handler)
    // Return unsubscribe function
    return () => ipcRenderer.removeListener(IPC_CHANNELS.APP_READY, handler)
  }
}

contextBridge.exposeInMainWorld('electronAPI', api)
