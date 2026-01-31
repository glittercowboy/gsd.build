export interface ModuleStatus {
  loaded: boolean
  version?: string
  error?: string
}

export async function verifySqlite(): Promise<ModuleStatus> {
  try {
    // Use require() for native modules - must be loaded from node_modules at runtime
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Database = require('better-sqlite3')
    const db = new Database(':memory:')
    const versionResult = db.prepare('SELECT sqlite_version()').get() as { 'sqlite_version()': string }
    const version = versionResult['sqlite_version()']
    db.close()

    return {
      loaded: true,
      version
    }
  } catch (error) {
    return {
      loaded: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}
