import { verifySqlite, type ModuleStatus as SqliteStatus } from './sqlite'
import { verifyLanceDB, type ModuleStatus as LanceStatus } from './vector'
import { verifyKuzu, type ModuleStatus as KuzuStatus } from './graph'
import { createChildLogger } from '../logging/logger'

const logger = createChildLogger('native-modules')

export interface ModuleStatus {
  loaded: boolean
  version?: string
  error?: string
}

export interface NativeModuleStatus {
  sqlite: ModuleStatus
  lancedb: ModuleStatus
  kuzu: ModuleStatus
}

let cachedStatus: NativeModuleStatus | null = null

export async function verifyNativeModules(): Promise<NativeModuleStatus> {
  logger.info('Verifying native modules...')

  const [sqlite, lancedb, kuzu] = await Promise.all([
    verifySqlite(),
    verifyLanceDB(),
    verifyKuzu()
  ])

  const status: NativeModuleStatus = { sqlite, lancedb, kuzu }

  // Log results
  for (const [name, result] of Object.entries(status)) {
    if (result.loaded) {
      logger.info(`${name}: loaded`, { version: result.version })
    } else {
      logger.error(`${name}: failed to load`, { error: result.error })
    }
  }

  cachedStatus = status
  return status
}

export function getNativeModuleStatus(): NativeModuleStatus | null {
  return cachedStatus
}
