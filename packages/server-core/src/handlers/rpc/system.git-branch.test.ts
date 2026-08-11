import { describe, expect, it, mock, beforeEach } from 'bun:test'
import { RPC_CHANNELS } from '@craft-agent/shared/protocol'
import type { RpcServer, HandlerFn, RequestContext } from '@craft-agent/server-core/transport'
import type { HandlerDeps } from '../handler-deps'
import { registerSystemCoreHandlers } from './system'

// Define mock functions with spread arguments to satisfy TypeScript compilation
const execSyncMock = mock((..._args: any[]) => {
  return 'main-branch-mock'
})

const getWorkspaceByNameOrIdMock = mock((workspaceId: string) => {
  if (workspaceId === 'remote-ws') {
    return { id: 'remote-ws', name: 'Remote Workspace', remoteServer: { url: 'https://example.com' } }
  }
  return { id: 'local-ws', name: 'Local Workspace' }
})

const validateFilePathMock = mock(async (filePath: string) => {
  if (filePath.includes('forbidden') || filePath.includes('outside')) {
    throw new Error('Access denied: file path is outside allowed directories')
  }
  return filePath
})

// Setup module mocks
mock.module('child_process', () => ({
  execSync: execSyncMock,
}))

mock.module('@craft-agent/shared/config', () => ({
  getWorkspaceByNameOrId: getWorkspaceByNameOrIdMock,
  getGitBashPath: () => null,
  setGitBashPath: () => {},
  clearGitBashPath: () => {},
}))

mock.module('@craft-agent/server-core/handlers', () => ({
  validateFilePath: validateFilePathMock,
}))

function createTestHarness() {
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

  registerSystemCoreHandlers(server, deps)

  const getBranch = handlers.get(RPC_CHANNELS.git.GET_BRANCH)
  if (!getBranch) {
    throw new Error('git.GET_BRANCH handler not registered')
  }

  return { getBranch }
}

describe('git.GET_BRANCH security validation', () => {
  beforeEach(() => {
    execSyncMock.mockClear()
    getWorkspaceByNameOrIdMock.mockClear()
    validateFilePathMock.mockClear()
  })

  it('rejects remote workspaces', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'remote-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, '/some/local/path')).rejects.toThrow(
      'Get git branch is not available for remote workspaces'
    )
    expect(execSyncMock).not.toHaveBeenCalled()
  })

  it('rejects paths outside allowed directories', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    await expect(getBranch(ctx, '/outside/forbidden-dir')).rejects.toThrow(
      'Access denied: file path is outside allowed directories'
    )
    expect(execSyncMock).not.toHaveBeenCalled()
  })

  it('allows valid local paths and returns branch name', async () => {
    const { getBranch } = createTestHarness()
    const ctx: RequestContext = {
      clientId: 'client-1',
      workspaceId: 'local-ws',
      webContentsId: 101,
    }

    const branch = await getBranch(ctx, '/some/allowed/path')
    expect(branch).toBe('main-branch-mock')
    expect(execSyncMock).toHaveBeenCalledTimes(1)
    expect(validateFilePathMock).toHaveBeenCalledTimes(1)
  })
})
