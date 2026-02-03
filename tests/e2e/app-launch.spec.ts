/**
 * E2E tests for GSD IDE app launch.
 *
 * REQUIREMENTS:
 * - Build the app first: npm run build
 * - On Linux without display: npm run test:e2e:headless (requires xvfb-run)
 * - On macOS/Windows or Linux with display: npm run test:e2e
 */
import { test, expect, _electron as electron, ElectronApplication, Page } from '@playwright/test'
import { join } from 'path'

let electronApp: ElectronApplication
let window: Page

test.describe('App Launch', () => {
  test.beforeAll(async () => {
    // Launch the Electron app with sandbox disabled for Linux CI environments
    electronApp = await electron.launch({
      args: [
        join(__dirname, '../../out/main/index.js'),
        '--no-sandbox',
        '--disable-gpu-sandbox',
      ],
      cwd: join(__dirname, '../..'),
    })

    // Wait for the first window to open
    window = await electronApp.firstWindow()

    // Wait for the app to be ready
    await window.waitForLoadState('domcontentloaded')
  })

  test.afterAll(async () => {
    if (electronApp) {
      await electronApp.close()
    }
  })

  test('app launches and shows window', async () => {
    // Verify window exists
    expect(window).toBeDefined()

    // Check that the window is visible (not minimized)
    const isVisible = await electronApp.evaluate(({ BrowserWindow }) => {
      const mainWindow = BrowserWindow.getAllWindows()[0]
      return mainWindow && mainWindow.isVisible()
    })
    expect(isVisible).toBe(true)
  })

  test('window displays GSD IDE heading', async () => {
    // Look for the GSD IDE heading that should be visible in the editor panel
    const heading = window.locator('h2:has-text("GSD IDE")')
    await expect(heading).toBeVisible()
  })

  test('window shows three-panel layout', async () => {
    // Verify the main panels are present
    // Files panel (left)
    const filesPanel = window.locator('text=Files').first()
    await expect(filesPanel).toBeVisible()

    // Editor panel (center)
    const editorPanel = window.locator('text=Editor').first()
    await expect(editorPanel).toBeVisible()

    // Agent panel (right)
    const agentPanel = window.locator('text=Agent').first()
    await expect(agentPanel).toBeVisible()
  })

  test('window shows bottom panels', async () => {
    // Git panel
    const gitPanel = window.locator('text=Git').first()
    await expect(gitPanel).toBeVisible()

    // Output panel
    const outputPanel = window.locator('text=Output').first()
    await expect(outputPanel).toBeVisible()
  })
})
