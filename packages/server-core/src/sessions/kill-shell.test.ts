import { describe, expect, it, mock, spyOn } from 'bun:test'
import { SessionManager } from './SessionManager.ts'
import { EventEmitter } from 'events'

// Mock dependencies
const mockPlatform = {
  logger: {
    info: mock(() => {}),
    warn: mock(() => {}),
    error: mock(() => {}),
    debug: mock(() => {}),
  },
} as any

describe('SessionManager.killShell security', () => {
  it('handles command injection attempts in shell command safely', async () => {
    // Instantiate SessionManager (we'll need to mock some of its internal state)
    const sm = new SessionManager(mockPlatform)

    // Setup a session with a malicious background command
    const sessionId = 'test-session'
    const shellId = 'test-shell'
    const maliciousCommand = 'test-cmd"; touch /tmp/pwned; echo "'

    // Directly inject session into private map for testing
    // @ts-ignore
    sm.sessions.set(sessionId, {
      backgroundShellCommands: new Map([[shellId, maliciousCommand]]),
      workspace: { id: 'test-workspace' },
    } as any)

    // Mock spawn to capture what it's called with
    const cp = await import('child_process')
    const spawnSpy = spyOn(cp, 'spawn').mockImplementation((command, args) => {
      const emitter = new EventEmitter() as any
      emitter.stdout = new EventEmitter()
      emitter.stderr = new EventEmitter()

      // Simulate pgrep not finding anything
      setTimeout(() => {
        emitter.emit('close', 1)
      }, 10)

      return emitter
    })

    // Mock process.kill
    const killSpy = spyOn(process, 'kill').mockImplementation(() => true)

    // Run the killShell method
    // @ts-ignore
    await sm.killShell(sessionId, shellId)

    // Verify pgrep was called with correctly escaped pattern and NO shell was used
    // Note: Use string matching or check specifically for the arguments
    const callArgs = spawnSpy.mock.calls[0];
    expect(callArgs[0]).toBe('pgrep');
    expect(callArgs[1]).toEqual(['-f', 'test-cmd"; touch /tmp/pwned; echo "']);

    // cleanup
    spawnSpy.mockRestore()
    killSpy.mockRestore()
  })

  it('validates PIDs before calling process.kill', async () => {
    const sm = new SessionManager(mockPlatform)
    const sessionId = 'test-session'
    const shellId = 'test-shell'
    const command = 'my-command'

    // @ts-ignore
    sm.sessions.set(sessionId, {
      backgroundShellCommands: new Map([[shellId, command]]),
      workspace: { id: 'test-workspace' },
    } as any)

    const cp = await import('child_process')
    const spawnSpy = spyOn(cp, 'spawn').mockImplementation(() => {
      const emitter = new EventEmitter() as any
      emitter.stdout = new EventEmitter()
      emitter.stderr = new EventEmitter()

      // Simulate pgrep finding an invalid/malicious PID string
      setTimeout(() => {
        emitter.stdout.emit('data', '123\n-1\nnot_a_pid\n456\n0\n')
        emitter.emit('close', 0)
      }, 10)

      return emitter
    })

    const killSpy = spyOn(process, 'kill').mockImplementation(() => true)

    // @ts-ignore
    await sm.killShell(sessionId, shellId)

    // Should only call kill for valid positive integer PIDs
    expect(killSpy).toHaveBeenCalledTimes(2)
    expect(killSpy).toHaveBeenCalledWith(123, 'SIGTERM')
    expect(killSpy).toHaveBeenCalledWith(456, 'SIGTERM')

    spawnSpy.mockRestore()
    killSpy.mockRestore()
  })
})
