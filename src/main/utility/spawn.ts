import { utilityProcess, type UtilityProcess } from 'electron'
import path from 'path'

// Stub logger until logging plan completes
const logger = {
  info: (msg: string, meta?: object) => console.log('[INFO]', msg, meta || ''),
  warn: (msg: string, meta?: object) => console.warn('[WARN]', msg, meta || ''),
}

let agentProcess: UtilityProcess | null = null

export function spawnUtilityProcess(): UtilityProcess {
  if (agentProcess) {
    return agentProcess
  }

  const modulePath = path.join(__dirname, '../../utility/index.js')

  agentProcess = utilityProcess.fork(modulePath, [], {
    serviceName: 'GSD Agent',
  })

  agentProcess.on('exit', (code) => {
    logger.warn('Utility process exited', { code })
    agentProcess = null
  })

  logger.info('Utility process spawned')
  return agentProcess
}

export function terminateUtilityProcess(): void {
  if (agentProcess) {
    agentProcess.kill()
    agentProcess = null
    logger.info('Utility process terminated')
  }
}

export function getUtilityProcess(): UtilityProcess | null {
  return agentProcess
}
