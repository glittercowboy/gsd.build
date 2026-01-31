/// <reference types="electron" />

console.log('[Utility] Process started')

const parentPort = (process as typeof process & { parentPort?: Electron.ParentPort }).parentPort

parentPort?.on('message', (event) => {
  console.log('[Utility] Received:', event.data)
  // Phase 2: Pi agent runtime here
})
