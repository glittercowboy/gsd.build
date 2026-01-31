export interface ModuleStatus {
  loaded: boolean
  version?: string
  error?: string
}

export async function verifyKuzu(): Promise<ModuleStatus> {
  try {
    // Verify module imports
    const kuzu = await import('kuzu')

    // Check if Database class exists
    if (typeof kuzu.Database !== 'function') {
      throw new Error('Kuzu Database class not found')
    }

    return {
      loaded: true,
      version: '0.11.3'
    }
  } catch (error) {
    return {
      loaded: false,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}
