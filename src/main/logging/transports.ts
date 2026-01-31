import { app } from 'electron'
import pino from 'pino'
import * as path from 'path'
import * as fs from 'fs'

export function getLogDir(): string {
  return path.join(app.getPath('userData'), 'logs')
}

export function getLogPath(): string {
  return path.join(getLogDir(), 'gsd-ide.log')
}

export function createFileTransport(): pino.DestinationStream {
  return pino.destination({
    dest: getLogPath(),
    sync: false,
    mkdir: true,
  })
}

export function rotateLogsIfNeeded(maxSizeBytes = 10 * 1024 * 1024): void {
  try {
    const logPath = getLogPath()
    const stats = fs.statSync(logPath)

    if (stats.size > maxSizeBytes) {
      const timestamp = Date.now()
      const rotatedPath = `${logPath}.${timestamp}`
      fs.renameSync(logPath, rotatedPath)

      // Log rotation event will be logged by the logger once it's initialized
      console.log(`Log file rotated to ${rotatedPath}`)
    }
  } catch (error) {
    // File doesn't exist yet or other error - that's fine, ignore
  }
}
