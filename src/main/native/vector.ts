export interface ModuleStatus {
  loaded: boolean
  version?: string
  error?: string
}

export async function verifyLanceDB(): Promise<ModuleStatus> {
  try {
    // Verify module imports without creating database
    const lancedb = await import('@lancedb/lancedb')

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
