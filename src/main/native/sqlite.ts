import Database from 'better-sqlite3'

export interface ModuleStatus {
  loaded: boolean
  version?: string
  error?: string
}

export async function verifySqlite(): Promise<ModuleStatus> {
  try {
    const db = new Database(':memory:')
    const result = db.pragma('sqlite_version', { simple: true }) as string
    db.close()

    return {
      loaded: true,
      version: result
    }
  } catch (error) {
    return {
      loaded: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}
