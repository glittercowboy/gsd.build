export const IPC_CHANNELS = {
  NATIVE_STATUS: 'native:status',
  LOG: 'log',
  APP_READY: 'app:ready',
} as const

export type IpcChannels = typeof IPC_CHANNELS
