import { describe, expect, it, mock } from 'bun:test'
import { homedir, tmpdir } from 'os'
import { join } from 'path'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'

// Mock the config module
mock.module('@craft-agent/shared/config', () => {
  return {
    getWorkspaceByNameOrId: (idOrName: string) => {
      if (idOrName === 'remote-ws') {
        return { remoteServer: 'http://remote.host', rootPath: '/remote' }
      }
      return { rootPath: '/local' }
    },
    getGitBashPath: () => null,
    setGitBashPath: () => {},
    clearGitBashPath: () => {},
  }
})

function createTestHarness(overrides?: { workspaceId?: string | null }) {
  const handlers = new Map<string, HandlerFn>()

  const server: RpcServer = {
    handle(channel, handler) {
      handlers.set(channel, handler)
    },
    push() {},
    async invokeClient() {
      return undefined
    },
  }

  const deps: HandlerDeps = {
    sessionManager: {} as HandlerDeps['sessionManager'],
    oauthFlowStore: {} as HandlerDeps['oauthFlowStore'],
    platform: {
      appRootPath: '/',
      resourcesPath: '/',
      isPackaged: false,
      appVersion: '0.0.0-test',
      isDebugMode: true,
      logger: {
        info: () => {},
        warn: () => {},
        error: () => {},
        debug: () => {},
      },
      imageProcessor: {
        getMetadata: async () => null,
        process: async () => Buffer.from(''),
      },
    },
  }

  // Import after module mock
  const { registerSystemCoreHandlers } = require('./system')
  registerSystemCoreHandlers(server, deps)

  const gitBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
  if (!gitBranch) {
    throw new Error('git.GET_BRANCH handler not registered')
  }

  const ctx: RequestContext = {
    clientId: 'client-1',
    workspaceId: overrides?.workspaceId ?? 'ws-1',
    webContentsId: 101,
  }

  return { gitBranch, ctx }
}

describe('git.GET_BRANCH security and access controls', () => {
  it('throws an error if the workspace is remote', async () => {
    const { gitBranch, ctx } = createTestHarness({ workspaceId: 'remote-ws' })

    await expect(gitBranch(ctx, tmpdir())).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
  })

  it('throws an error if the path is outside allowed directories (path traversal/unauthorized access)', async () => {
    const { gitBranch, ctx } = createTestHarness({ workspaceId: 'local-ws' })

    // A path that is outside allowed directories (e.g. root or system folder outside homedir/tmpdir)
    const unauthorizedPath = '/etc' // Typical unix unauthorized path, or C:\Windows on Win32
    const targetPath = process.platform === 'win32' ? 'C:\\Windows\\System32' : unauthorizedPath

    await expect(gitBranch(ctx, targetPath)).rejects.toThrow(
      'Access denied'
    )
  })

  it('safely handles validation and returns null/value for valid allowed directory', async () => {
    const { gitBranch, ctx } = createTestHarness({ workspaceId: 'local-ws' })

    // A path inside the temporary directory is allowed
    const validTempSubdir = join(tmpdir(), 'craft-agent-test-git-branch')

    // It should not throw "Access denied", it might fail in execSync if it is not a git repo, returning null
    const result = await gitBranch(ctx, validTempSubdir)
    expect(result).toBeNull()
  })
})
