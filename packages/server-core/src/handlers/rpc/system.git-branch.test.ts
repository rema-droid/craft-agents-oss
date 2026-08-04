import { mock, describe, expect, it, beforeAll } from 'bun:test'

// Mock dependencies that may not be available in workspace test environment
mock.module('@mariozechner/pi-ai', () => ({}))
mock.module('@mariozechner/pi-coding-agent', () => ({}))
mock.module('electron', () => ({}))
mock.module('shell-quote', () => ({
  parse: (str: string) => [str],
  quote: (arr: string[]) => arr.join(' '),
}))
mock.module('@anthropic-ai/claude-agent-sdk', () => ({
  ClaudeAgent: class {},
}))
mock.module('zod', () => ({
  z: {
    object: () => ({
      extend: () => ({}),
      parse: (val: any) => val,
      safeParse: () => ({ success: true, data: {} }),
    }),
    string: () => ({
      min: () => ({}),
      max: () => ({}),
      optional: () => ({}),
    }),
    number: () => ({}),
    boolean: () => ({}),
    array: () => ({}),
    union: () => ({}),
    record: () => ({}),
    any: () => ({}),
  }
}))
mock.module('bash-parser', () => ({}))
mock.module('@craft-agent/session-tools-core', () => ({}))

// Mock config module to simulate local and remote workspaces
mock.module('@craft-agent/shared/config', () => {
  return {
    getWorkspaceByNameOrId: (id: string) => {
      if (id === 'remote-ws') {
        return {
          id: 'remote-ws',
          name: 'Remote Workspace',
          rootPath: '/remote',
          remoteServer: { url: 'wss://remote-server' },
        }
      }
      return {
        id: 'local-ws',
        name: 'Local Workspace',
        rootPath: '/local',
      }
    },
  }
})

describe('Security Dual-Guard Unit Tests', () => {
  let assertLocalWorkspace: any
  let validateFilePath: any
  let homedir: any

  beforeAll(async () => {
    const utils = await import('../utils')
    assertLocalWorkspace = utils.assertLocalWorkspace
    validateFilePath = utils.validateFilePath
    const os = await import('os')
    homedir = os.homedir
  })

  describe('assertLocalWorkspace', () => {
    it('accepts a local workspace', () => {
      const ctx = { workspaceId: 'local-ws' }
      expect(() => assertLocalWorkspace(ctx, 'Some Action')).not.toThrow()
    })

    it('throws an error for a remote workspace', () => {
      const ctx = { workspaceId: 'remote-ws' }
      expect(() => assertLocalWorkspace(ctx, 'Some Action')).toThrow(
        'Some Action is not available for remote workspaces'
      )
    })
  })

  describe('validateFilePath', () => {
    it('accepts valid paths in allowed directories', async () => {
      const safePath = await validateFilePath(homedir())
      expect(safePath).toBe(homedir())
    })

    it('rejects relative paths', async () => {
      await expect(validateFilePath('relative/path')).rejects.toThrow(
        'Only absolute file paths are allowed'
      )
    })

    it('rejects paths outside allowed directories (e.g. /etc)', async () => {
      // Under non-Windows environments, /etc is usually outside homedir & tmpdir
      if (process.platform !== 'win32') {
        await expect(validateFilePath('/etc')).rejects.toThrow(
          'Access denied: file path is outside allowed directories'
        )
      }
    })

    it('rejects sensitive files', async () => {
      const sensitivePath = `${homedir()}/.ssh/id_rsa`
      await expect(validateFilePath(sensitivePath)).rejects.toThrow(
        'Access denied: cannot read sensitive files'
      )
    })
  })
})
