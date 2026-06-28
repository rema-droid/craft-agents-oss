import { describe, expect, it, beforeEach, afterEach } from 'bun:test'
import { SessionManager } from './SessionManager'
import { join } from 'path'
import { tmpdir } from 'os'
import { mkdirSync, rmSync, existsSync, writeFileSync } from 'fs'

describe('SessionManager.killShell command injection', () => {
  let sessionManager: SessionManager
  const testWorkspaceDir = join(tmpdir(), `craft-test-ws-${Date.now()}`)

  beforeEach(() => {
    if (!existsSync(testWorkspaceDir)) {
      mkdirSync(testWorkspaceDir, { recursive: true })
    }
    sessionManager = new SessionManager()
  })

  afterEach(() => {
    rmSync(testWorkspaceDir, { recursive: true, force: true })
  })

  it('vulnerability check: should not allow command injection via shell command', async () => {
    const sessionId = 'test-session'
    const shellId = 'test-shell'
    // This command tries to create a file in the temp directory if injection works
    const canaryFile = join(testWorkspaceDir, 'injection_canary')
    const injectionCommand = `random-command"; touch ${canaryFile}; #`

    // We need to manually add a session to the private sessions map
    // Since it's private, we'll use a hack or just use createSession if possible
    // But createSession requires a lot of setup.
    // Let's use the fact that it's JS/TS and use any
    const workspace = {
      id: 'test-ws',
      name: 'Test Workspace',
      rootPath: testWorkspaceDir,
    }

    const managedSession = {
      id: sessionId,
      workspace,
      backgroundShellCommands: new Map([[shellId, injectionCommand]]),
      // minimal managed session fields
      messages: [],
      isProcessing: false,
      lastMessageAt: Date.now(),
      messageQueue: [],
      backgroundTaskOutputs: new Map(),
      messagesLoaded: true,
      tokenRefreshManager: { clearCooldown: () => {} }
    }

    ;(sessionManager as any).sessions.set(sessionId, managedSession)
    // Mock sendEvent to avoid errors
    ;(sessionManager as any).sendEvent = () => {}

    // Execute killShell
    await sessionManager.killShell(sessionId, shellId)

    // Check if the canary file was created
    const injected = existsSync(canaryFile)
    expect(injected).toBe(false)
  })
})
