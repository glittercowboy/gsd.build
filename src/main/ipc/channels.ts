export { IPC_CHANNELS } from '../../shared/ipc-channels'

export interface NativeModuleStatus {
  sqlite: { loaded: boolean; version?: string; error?: string }
  lancedb: { loaded: boolean; version?: string; error?: string }
  kuzu: { loaded: boolean; version?: string; error?: string }
}

export interface LogData {
  level: string
  message: string
  meta?: object
}

export type NativeStatusHandler = () => Promise<NativeModuleStatus>
export type LogHandler = (data: LogData) => void
