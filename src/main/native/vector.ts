export interface ModuleStatus {
  loaded: boolean
  version?: string
  error?: string
}

export async function verifyLanceDB(): Promise<ModuleStatus> {
  try {
    // Use require() for native modules - must be loaded from node_modules at runtime
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const lancedb = require('@lancedb/lancedb')

    // Check if connect function exists
    if (typeof lancedb.connect !== 'function') {
      throw new Error('LanceDB connect function not found')
    }

    return {
      loaded: true,
      version: '0.23.0'
    }
  } catch (error) {
    return {
      loaded: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}
