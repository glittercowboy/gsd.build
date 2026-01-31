export interface NativeModuleStatus {
  sqlite: { loaded: boolean; version?: string; error?: string }
  lancedb: { loaded: boolean; version?: string; error?: string }
  kuzu: { loaded: boolean; version?: string; error?: string }
}

export interface ElectronAPI {
  platform: NodeJS.Platform
  versions: {
    electron: string
    node: string
    chrome: string
  }
  log: (level: string, message: string, meta?: object) => void
  getNativeModuleStatus: () => Promise<NativeModuleStatus>
  onAppReady: (callback: () => void) => () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
