import { utilityProcess, type UtilityProcess } from 'electron'
import path from 'path'
import { logger } from '../logging/logger'

let agentProcess: UtilityProcess | null = null

export function spawnUtilityProcess(): UtilityProcess {
  if (agentProcess) {
    return agentProcess
  }

  // In dev mode, __dirname points to out/main
  // In production, same structure
  // utility is built to out/utility/index.js
  const modulePath = path.join(__dirname, '../utility/index.js')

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
