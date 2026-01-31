export interface ElectronAPI {
  platform: NodeJS.Platform
  versions: {
    electron: string
    node: string
    chrome: string
  }
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
